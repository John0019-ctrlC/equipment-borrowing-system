// MySQL connection pool using mysql2.
// Uses the XAMPP default: root with no password on localhost:3306.
// Override with environment variables if needed.

const mysql = require('mysql2');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',           // XAMPP default: no password
  database: process.env.DB_NAME || 'equipment_borrowing_system_db',
  // Cloud databases such as TiDB require TLS.
  ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Export the promise-based pool so you can use async/await
const promisePool = pool.promise();

// Quick connectivity test — call once at startup
async function testConnection() {
  try {
    const [rows] = await promisePool.query('SELECT 1');
    console.log('✅ MySQL connected to equipment_borrowing_system_db');
  } catch (err) {
    console.error('❌ MySQL connection failed:', err.message);
    console.error('   Make sure XAMPP MySQL is running and the database exists.');
    process.exit(1);
  }
}

module.exports = { pool, promisePool, testConnection };

