const mysql = require('mysql2/promise');
require('dotenv').config();

// This is the ONE shared database. It only stores the registry
// of organizations -> which tenant database each one owns.
// It never stores users, trips, branches, etc.
const masterPool = mysql.createPool({
  host: process.env.MASTER_DB_HOST,
  port: process.env.MASTER_DB_PORT,
  user: process.env.MASTER_DB_USER,
  password: process.env.MASTER_DB_PASSWORD,
  database: process.env.MASTER_DB_NAME, // e.g. app_master
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

(async () => {
  try {
    const conn = await masterPool.getConnection();
    console.log('✅ Master DB connected:', process.env.MASTER_DB_NAME);
    conn.release();
  } catch (err) {
    console.error('❌ Master DB connection failed:', err.message);
  }
})();

module.exports = masterPool;