const mysql = require('mysql2/promise');
const masterPool = require('./masterDb');
const { TENANT_TABLES_SQL } = require('../utils/tenantSchema');
require('dotenv').config();

// In-memory cache: domainId -> mysql connection pool.
// Keeps us from opening a fresh pool on every single request.
const tenantPools = new Map();

function dbNameFor(domainId) {
  // "acme" -> "tenant_acme" (this is the auto-generated DB name
  // you saw as u926963401_travel-style names in phpMyAdmin)
  return `tenant_${domainId}`;
}

// Called ONCE, at registration time, for a brand new organization.
async function createTenantDatabase(domainId) {
  const dbName = dbNameFor(domainId);

  // Needs a connection with rights to CREATE DATABASE (root/admin creds)
  const rootConn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_ADMIN_USER,
    password: process.env.DB_ADMIN_PASSWORD,
    multipleStatements: true,
  });

  try {
    await rootConn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4`);
    await rootConn.query(`USE \`${dbName}\``);
    await rootConn.query(TENANT_TABLES_SQL); // creates all 5 tables inside it
  } finally {
    await rootConn.end();
  }

  return dbName;
}

// Returns a cached pool for a tenant, creating one if this is the
// first request that touches that tenant since server start.
function getTenantPool(domainId) {
  const dbName = dbNameFor(domainId);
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

// Used by middleware on every authenticated request: confirms the
// domain is a real, active org in the master registry before
// handing back a pool for it.
async function resolveTenantPoolByDomain(domainId) {
  const [rows] = await masterPool.query(
    'SELECT domain_id, db_name, status FROM organizations WHERE domain_id = ?',
    [domainId]
  );
  if (rows.length === 0) return null;
  if (rows[0].status !== 'active') return null;
  return getTenantPool(domainId);
}

module.exports = { createTenantDatabase, getTenantPool, resolveTenantPoolByDomain, dbNameFor };