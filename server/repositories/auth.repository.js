import pool from '../db/pool.js';

async function findByUsername(user) {
  const query = `
    SELECT username, public_id, password_hash, role, full_name
    FROM users
    WHERE username = $1
    LIMIT 1
    `;

  const result = await pool.query(query, [user]);
  return result.rows[0] || null;
}

async function findByPublicID(pubId) {
  const query = `
  SELECT public_id, full_name, role
  FROM users
  WHERE public_id = $1
  LIMIT 1
  `;

  const result = await pool.query(query, [pubId]);
  return result.rows[0] || null;
}

async function createUser({ username, passwordHash, role, fullName }) {
  const query = `
    INSERT INTO users (username, password_hash, role, full_name)
    VALUES ($1, $2, $3, $4)
    RETURNING public_id, role, created_at
    `;

  const values = [username, passwordHash, role, fullName];
  const result = await pool.query(query, values);
  return result.rows[0];
}

export { createUser, findByUsername, findByPublicID };
