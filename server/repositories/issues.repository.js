import pool from '../db/pool.js';

export async function findAllIssues() {
  const query = `
    SELECT 
      i.public_id,
      i.title,
      i.description,
      i.priority,
      i.status,
      i.date_created,
      i.completed_at,
      u.username AS assigned_to_username
    FROM issues i
    LEFT JOIN users u ON i.assigned_to = u.id
    ORDER BY i.date_created DESC
  `;

  const result = await pool.query(query);
  return result.rows;
}

export async function findIssueByPublicId(publicId) {
  const query = `
    SELECT public_id, title, description, priority, status, date_created, assigned_to, completed_at
    FROM issues
    WHERE public_id = $1
    LIMIT 1
  `;

  const result = await pool.query(query, [publicId]);
  return result.rows[0] || null;
}

export async function createIssue({ title, description, priority }) {
  const query = `
    INSERT INTO issues (title, description, priority, status)
    VALUES ($1, $2, $3, 'available')
    RETURNING public_id, title, description, priority, status, date_created
  `;

  const values = [title, description, priority];
  const result = await pool.query(query, values);

  return result.rows[0];
}

export async function updateIssueStatus(publicId, status) {
  const query = `
    UPDATE issues
    SET status = $1::varchar,
        completed_at = CASE 
          WHEN $1::varchar = 'finished' THEN CURRENT_TIMESTAMP
          ELSE completed_at
        END
    WHERE public_id = $2
    RETURNING public_id, status, completed_at
  `;

  const result = await pool.query(query, [status, publicId]);
  return result.rows[0] || null;
}

// assign issue (admin only)
export async function assignIssue(publicId, userId) {
  const query = `
    UPDATE issues
    SET assigned_to = $1
    WHERE public_id = $2
    RETURNING public_id, status, assigned_to
  `;

  const result = await pool.query(query, [userId, publicId]);
  return result.rows[0] || null;
}

// DELETE issue (admin only)
export async function deleteIssue(publicId) {
  const query = `
    DELETE FROM issues
    WHERE public_id = $1
    RETURNING public_id, title, priority, status, assigned_to
  `;

  const result = await pool.query(query, [publicId]);
  return result.rows[0] || null;
}
