const fs = require('fs');
const path = require('path');
const { pool, testConnection } = require('../config/db');

async function setupDatabase() {
  try {
    const info = await testConnection();
    console.log(`Connected to PostgreSQL database "${info.db}" at ${info.server_time.toISOString()}`);

    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await pool.query(schemaSql);
    console.log('Executed backend/sql/schema.sql successfully.');

    const columnsResult = await pool.query(`
      SELECT column_name, data_type, character_maximum_length, numeric_precision, numeric_scale, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'hotels'
      ORDER BY ordinal_position
    `);

    console.log('\nhotels table columns:');
    console.table(columnsResult.rows);

    const countResult = await pool.query('SELECT COUNT(*)::int AS count FROM hotels');
    console.log(`Row count in hotels table: ${countResult.rows[0].count}`);
  } catch (err) {
    console.error('Database setup failed:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

setupDatabase();
