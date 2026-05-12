import pool from './pool.js';

async function testConnection() {
  try {
    const result = await pool.query('SELECT NOW()');
    console.log('DB Connected Successfully:', result.rows[0]);
  } catch (err) {
    console.error('DB Connection failed:', err.message);
  } finally {
    await pool.end();
  }
}

testConnection();
