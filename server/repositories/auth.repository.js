import pool from '../db/pool.js';

async function findByUsername(user) {
  const query = `
    SELECT username, public_id, password_hash, role
    FROM users
    WHERE username = $1
    LIMIT 1
    `;

  const result = await pool.query(query, [user]);
  return result.rows[0] || null;
}

async function createUser({ username, passwordHash, role }) {
  const query = `
    INSERT INTO users (username, password_hash, role)
    VALUES ($1, $2, $3)
    RETURNING public_id, role, created_at
    `;

  const values = [username, passwordHash, role];
  const result = await pool.query(query, values);
  return result.rows[0];
}

export { createUser, findByUsername as findByUsername };
