const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const masterPool = require('../config/db');
const { getTenantPool } = require('../config/tenantManager');
const { sendOtpEmail } = require('../config/mailer');
require('dotenv').config();

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_EXPIRY_MINUTES = 10;

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

// Each org has its own database, so the same email CAN exist in more
// than one org (e.g. a consultant who is a member of two companies).
// That means login needs to know WHICH org to look in — so the
// frontend must send domainId alongside email + password.
async function getTenantByDomain(domainId) {
  const [rows] = await masterPool.query(
    'SELECT id, domain_id, db_name, status, company_name FROM organizations WHERE domain_id = ?',
    [domainId]
  );
  if (rows.length === 0) return null;
  if (rows[0].status !== 'active') return null;
  return rows[0];
}

// POST /api/auth/login  { domainId, email, password }
exports.login = async (req, res) => {
  try {
    let { domainId, email, password } = req.body;

    if (!domainId || !email || !password) {
      return res.status(400).json({ success: false, message: 'Domain, email and password required' });
    }

    domainId = String(domainId).toLowerCase().trim();
    email = normalizeEmail(email);

    const org = await getTenantByDomain(domainId);
    if (!org) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const tenantPool = getTenantPool(org.db_name);

    const [rows] = await tenantPool.query(
      'SELECT * FROM users WHERE LOWER(TRIM(email)) = ? LIMIT 1',
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const user = rows[0];

    if (!user.password) {
      console.error(`Login blocked: user ${user.id} has no password hash set`);
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, organizationId: org.id, domainId: org.domain_id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
        organization: { id: org.id, domainId: org.domain_id, companyName: org.company_name },
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/auth/forgot-password  { domainId, email }
exports.forgotPassword = async (req, res) => {
  try {
    let { domainId, email } = req.body;
    if (!domainId || !email || !emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: 'Domain and valid email are required' });
    }
    domainId = String(domainId).toLowerCase().trim();
    email = normalizeEmail(email);

    const org = await getTenantByDomain(domainId);
    if (!org) {
      return res.status(200).json({ success: true, message: 'If that email exists, a code has been sent.' });
    }

    const tenantPool = getTenantPool(org.db_name);
    const [users] = await tenantPool.query('SELECT id FROM users WHERE LOWER(TRIM(email)) = ?', [email]);
    if (users.length === 0) {
      return res.status(200).json({ success: true, message: 'If that email exists, a code has been sent.' });
    }

    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await tenantPool.query('UPDATE password_resets SET used = 1 WHERE email = ? AND used = 0', [email]);
    await tenantPool.query(
      'INSERT INTO password_resets (email, otp, expires_at) VALUES (?, ?, ?)',
      [email, otp, expiresAt]
    );

    await sendOtpEmail(email, otp);

    return res.status(200).json({ success: true, message: 'If that email exists, a code has been sent.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/auth/reset-password  { domainId, email, otp, password }
exports.resetPassword = async (req, res) => {
  try {
    let { domainId, email, otp, password } = req.body;
    if (!domainId || !email || !otp || !password) {
      return res.status(400).json({ success: false, message: 'Domain, email, code, and new password are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
    }
    domainId = String(domainId).toLowerCase().trim();
    email = normalizeEmail(email);

    const org = await getTenantByDomain(domainId);
    if (!org) {
      return res.status(400).json({ success: false, message: 'Invalid or expired code' });
    }

    const tenantPool = getTenantPool(org.db_name);

    const [rows] = await tenantPool.query(
      `SELECT * FROM password_resets
       WHERE email = ? AND otp = ? AND used = 0 AND expires_at > NOW()
       ORDER BY id DESC LIMIT 1`,
      [email, otp]
    );

    if (rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid or expired code' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await tenantPool.query('UPDATE users SET password = ? WHERE LOWER(TRIM(email)) = ?', [hashedPassword, email]);
    await tenantPool.query('UPDATE password_resets SET used = 1 WHERE id = ?', [rows[0].id]);

    return res.status(200).json({ success: true, message: 'Password reset successfully' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.resendOtp = exports.forgotPassword;

// GET /api/auth/me — needs verifyToken + requireTenant
exports.getMe = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }

    const [rows] = await req.db.query(
      'SELECT id, full_name, email, phone, role, created_at FROM users WHERE id = ?',
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const user = rows[0];

    return res.status(200).json({
      success: true,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        createdAt: user.created_at,
        organization: { id: req.user.organizationId, domainId: req.user.domainId },
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};
