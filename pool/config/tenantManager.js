const mysql = require('mysql2/promise');
const masterPool = require('./db'); // your existing u926963401_travel pool
const { TENANT_TABLES_SQL } = require('../utils/tenantSchema');
require('dotenv').config();

// Cache of live connection pools, one per allocated tenant database.
const tenantPools = new Map();

// Called at registration time. Picks the next free database out of
// db_pool (FOR UPDATE locks the row so two simultaneous registrations
// can't grab the same database), marks it allocated, and creates the
// standard tables inside it. Needs NO admin/CREATE DATABASE rights —
// the database already exists and your DB user already has ALL
// PRIVILEGES on it (granted via hPanel when you created it).
async function allocateDbFromPool(masterConn, domainId) {
  const [rows] = await masterConn.query(
    'SELECT db_name FROM db_pool WHERE allocated = 0 LIMIT 1 FOR UPDATE'
  );

  if (rows.length === 0) {
    const err = new Error('No free databases left in the pool. Add more via hPanel and INSERT INTO db_pool.');
    err.code = 'POOL_EXHAUSTED';
    throw err;
  }

  const dbName = rows[0].db_name;

  await masterConn.query(
    'UPDATE db_pool SET allocated = 1, domain_id = ?, allocated_at = NOW() WHERE db_name = ?',
    [domainId, dbName]
  );

  // Create the standard table set inside the newly assigned database.
  const tenantConn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: dbName,
    multipleStatements: true,
  });
  try {
    await tenantConn.query(TENANT_TABLES_SQL);
  } finally {
    await tenantConn.end();
  }

  return dbName;
}

// Cached pool for a given tenant database name.
function getTenantPool(dbName) {
  if (tenantPools.has(dbName)) return tenantPools.get(dbName);

  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: dbName,
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
  });

  tenantPools.set(dbName, pool);
  return pool;
}

// Used by middleware on every authenticated request: looks up which
// database belongs to a domainId, confirms the org is active, and
// returns a ready pool for it.
async function resolveTenantPoolByDomain(domainId) {
  const [rows] = await masterPool.query(
    'SELECT db_name, status FROM organizations WHERE domain_id = ?',
    [domainId]
  );
  if (rows.length === 0) return null;
  if (rows[0].status !== 'active') return null;
  return getTenantPool(rows[0].db_name);
}

module.exports = { allocateDbFromPool, getTenantPool, resolveTenantPoolByDomain };
