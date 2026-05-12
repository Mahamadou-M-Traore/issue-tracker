import pool from '../db/pool.js';
import {
  createIssue,
  findAllIssues,
  findIssueByPublicId,
  updateIssueStatus,
  assignIssue,
  deleteIssue,
} from '../repositories/issues.repositories.js';

afterAll(async () => await pool.end());

//
// REPOSITORY TESTS
//

describe.skip('Issues Repository', () => {
  const createdIssues = [];
  afterAll(async () => {
    if (createdIssues.length > 0) {
      await pool.query('DELETE FROM issues WHERE public_id = ANY($1)', [
        createdIssues,
      ]);
    }
  });

  // 1
  test('createIssue should insert issue', async () => {
    const issue = await createIssue({
      title: 'Test Issue',
      description: 'Test Description',
      priority: 'low',
    });
    createdIssues.push(issue.public_id);

    expect(issue.public_id).toBeDefined();
    expect(issue.status).toBe('available');
    expect(issue.priority).toBe('low');
  });

  // 2
  test('findAllIssues should return list', async () => {
    const issues = await findAllIssues();

    expect(Array.isArray(issues)).toBe(true);
    expect(issues.length).toBeGreaterThan(0);
  });

  // 3
  test('findIssueByPublicId should return issue', async () => {
    const issue = await findIssueByPublicId(createdIssues[0]);

    expect(issue).toBeDefined();
    expect(issue.public_id).toBe(createdIssues[0]);
  });

  // 4
  test('updateIssueStatus should update status', async () => {
    const updated = await updateIssueStatus(createdIssues[0], 'in_progress');
    expect(updated.status).toBe('in_progress');
  });

  // 5
  test('assignIssue should set assigned_to', async () => {
    // assumes at least one user exists in DB
    const userResult = await pool.query('SELECT id FROM users LIMIT 1');
    const userId = userResult.rows[0].id;
    const updated = await assignIssue(createdIssues[0], userId);

    expect(updated.assigned_to).toBe(userId);
  });

  // 6
  test('deleteIssue should remove issue', async () => {
    const issue = await createIssue({
      title: 'Delete Me',
      description: 'Temp',
      priority: 'medium',
    });
    const deleted = await deleteIssue(issue.public_id);

    expect(deleted.public_id).toBe(issue.public_id);
  });
});
