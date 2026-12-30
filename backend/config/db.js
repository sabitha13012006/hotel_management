const { Pool } = require('pg');
const dotenv = require('dotenv');
const path = require('path');

// Load backend/.env even when this file is imported by a standalone script
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'hotel_management',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

async function testConnection() {
  const result = await pool.query('SELECT current_database() AS db, NOW() AS server_time');
  return result.rows[0];
}

module.exports = {
  pool,
  testConnection,
};
