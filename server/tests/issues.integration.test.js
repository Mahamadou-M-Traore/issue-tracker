import pool from '../db/pool.js';
import {
  createIssue,
  findAllIssues,
  findIssueByPublicId,
  updateIssueStatus,
  assignIssue,
  deleteIssue,
} from '../repositories/issues.repository.js';
import * as service from '../services/issues.service.js';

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
    const userResult = await pool.query('SELECT public_id FROM users LIMIT 1');
    const userId = userResult.rows[0].public_id;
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

//
// SERVICE TESTS
//

describe.skip('Issues Service', () => {
  const issueIds = [];
  const userIds = [];

  afterAll(async () => {
    if (issueIds.length > 0) {
      await pool.query('DELETE FROM issues WHERE public_id = ANY($1)', [
        issueIds,
      ]);
    }
    if (userIds.length > 0) {
      await pool.query('DELETE FROM users WHERE public_id = ANY($1)', [
        userIds,
      ]);
    }
  });

  beforeAll(async () => {
    const res = await pool.query(`
      INSERT INTO users (username, password_hash, role, full_name)
      VALUES ('service_test_user', 'hash', 'user', 'full-name')
      RETURNING public_id
    `);
    userIds.push(res.rows[0].public_id);
  });

  // 1
  test('createIssueService should reject invalid priority', async () => {
    const result = await service.createIssueService({
      title: 'Test',
      description: 'desc',
      priority: 'invalid',
    });

    expect(result.success).toBe(false);
    expect(result.error).toBe('Invalid priority');
  });

  // 2
  test('createIssueService should create valid issue', async () => {
    const result = await service.createIssueService({
      title: 'Valid Issue',
      description: 'desc',
      priority: 'low',
    });

    expect(result.success).toBe(true);
    expect(result.issue.public_id).toBeDefined();
    issueIds.push(result.issue.public_id);
  });

  // 3
  test('updateStatusService should reject invalid status', async () => {
    const result = await service.updateStatusService(issueIds[0], 'bad_status');

    expect(result.success).toBe(false);
    expect(result.error).toBe('Invalid status');
  });

  // 4
  test('assignIssueService should forbid non-admin', async () => {
    const result = await service.assignIssueService(
      issueIds[0],
      userIds[0],
      'user'
    );

    expect(result.success).toBe(false);
    expect(result.error).toBe('Forbidden');
  });

  // 5
  test('assignIssueService should allow admin', async () => {
    const result = await service.assignIssueService(
      issueIds[0],
      userIds[0],
      'admin'
    );

    expect(result.success).toBe(true);
    expect(result.issue.public_id).toBe(issueIds[0]);
    expect(result.issue.assigned_to).toBe(userIds[0]);
  });

  // 6
  test('updateStatusService should update valid status', async () => {
    const result = await service.updateStatusService(
      issueIds[0],
      'in_progress'
    );

    expect(result.success).toBe(true);
    expect(result.issue.status).toBe('in_progress');
  });

  // 7
  test('deleteIssueService should forbid non-admin', async () => {
    const result = await service.deleteIssueService(issueIds[0], 'user');

    expect(result.success).toBe(false);
    expect(result.error).toBe('Forbidden');
  });

  // 8
  test('deleteIssueService should allow admin', async () => {
    const temp = await service.createIssueService({
      title: 'Delete Me',
      description: 'temp',
      priority: 'low',
    });

    issueIds.push(temp.issue.public_id);
    const result = await service.deleteIssueService(
      temp.issue.public_id,
      'admin'
    );

    expect(result.success).toBe(true);
    expect(result.issue.public_id).toBe(temp.issue.public_id);
    expect(result.issue.title).toBe(temp.issue.title);
    expect(result.issue.priority).toBe(temp.issue.priority);
  });
});
