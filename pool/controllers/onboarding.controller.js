const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { allocateDbFromPool, getTenantPool } = require('../config/tenantManager');
require('dotenv').config();

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// GET /api/onboarding/check-domain/:domainId
exports.checkDomain = async (req, res) => {
  try {
    const { domainId } = req.params;
    const clean = (domainId || '').toLowerCase().trim();

    if (!clean || !/^[a-z0-9-]+$/.test(clean)) {
      return res.status(400).json({ success: false, available: false, message: 'Invalid domain format' });
    }

    const [rows] = await pool.query('SELECT id FROM organizations WHERE domain_id = ?', [clean]);
    return res.status(200).json({ success: true, available: rows.length === 0 });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/onboarding/register
// Flow: validate -> allocate a free database from the pool (no
// CREATE DATABASE needed) -> create its tables -> register it in
// organizations -> write the owner user + branches into that
// tenant's OWN database.
exports.register = async (req, res) => {
  const masterConn = await pool.getConnection();

  try {
    const {
      fullName, email, phone, password,
      domainId, companyName, orgSize, branchType,
      website, industry, address, gst, description, branches,
    } = req.body;

    if (!fullName || !email || !phone || !password) {
      return res.status(400).json({ success: false, message: 'Missing personal details' });
    }
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: 'Invalid email address' });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
    }
    if (!companyName || !orgSize || !branchType) {
      return res.status(400).json({ success: false, message: 'Missing company details' });
    }
    const cleanDomain = (domainId || '').toLowerCase().trim();
    if (!cleanDomain || !/^[a-z0-9-]+$/.test(cleanDomain)) {
      return res.status(400).json({ success: false, message: 'Invalid domain ID' });
    }
    if (branchType === 'multiple' && (!Array.isArray(branches) || branches.length === 0)) {
      return res.status(400).json({ success: false, message: 'At least one branch is required' });
    }

    await masterConn.beginTransaction();

    const [existingDomain] = await masterConn.query(
      'SELECT id FROM organizations WHERE domain_id = ?',
      [cleanDomain]
    );
    if (existingDomain.length > 0) {
      await masterConn.rollback();
      return res.status(409).json({ success: false, message: 'Domain ID is already taken' });
    }

    // 1. Grab a free database from the pool and build its tables
    const tenantDbName = await allocateDbFromPool(masterConn, cleanDomain);

    // 2. Register it in the master organizations table
    const [orgResult] = await masterConn.query(
      `INSERT INTO organizations
        (company_name, domain_id, db_name, org_size, branch_type, website, industry, address, gst_number, description, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
      [
        companyName, cleanDomain, tenantDbName, orgSize, branchType,
        website || null, industry || null, address || null, gst || null, description || null,
      ]
    );
    const organizationId = orgResult.insertId;

    // 3. Owner user + branches go into the TENANT's own database
    const tenantPool = getTenantPool(tenantDbName);
    const hashedPassword = await bcrypt.hash(password, 10);

    const [userResult] = await tenantPool.query(
      `INSERT INTO users (full_name, email, phone, password, role) VALUES (?, ?, ?, ?, 'owner')`,
      [fullName, email, phone, hashedPassword]
    );
    const userId = userResult.insertId;

    if (branchType === 'multiple') {
      const branchValues = branches.map((b) => [b.name, b.location, b.contact]);
      await tenantPool.query(
        'INSERT INTO branches (name, location, contact) VALUES ?',
        [branchValues]
      );
    }

    await masterConn.commit();

    const token = jwt.sign(
      { id: userId, organizationId, domainId: cleanDomain, role: 'owner' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return res.status(201).json({
      success: true,
      message: 'Organization created with its own database',
      token,
      organization: { id: organizationId, companyName, domainId: cleanDomain, dbName: tenantDbName },
      user: { id: userId, fullName, email, role: 'owner' },
    });
  } catch (err) {
    await masterConn.rollback();
    console.error(err);
    if (err.code === 'POOL_EXHAUSTED') {
      return res.status(503).json({ success: false, message: 'Signups are temporarily full. Please try again shortly.' });
    }
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Domain or email already exists' });
    }
    return res.status(500).json({ success: false, message: 'Server error' });
  } finally {
    masterConn.release();
  }
};
