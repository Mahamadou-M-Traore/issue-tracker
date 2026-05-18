import pool from '../db/pool.js';

export async function findAllNames() {
  const query = `
    SELECT public_id, full_name
    FROM users
    ORDER BY full_name
    `;

  const result = await pool.query(query);
  return result.rows;
}
