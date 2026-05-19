import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'assert';
import {
  created,
  uid,
  dbCreateUser,
  dbCreateIssue,
  loginAndGetCookie,
} from '../support/world.js';
import * as issueService from '../../server/services/issues.service.js';

Given('I am logged in as a regular user', async function () {
  const username = uid('reg_user');
  const password = 'pass123';
  await dbCreateUser({ username, password, role: 'user' });
  this.cookie = await loginAndGetCookie(username, password);
  assert.ok(this.cookie, 'Failed to get JWT cookie for regular user');
});

Given('I am logged in as an administrator', async function () {
  const username = uid('admin_user');
  const password = 'adminpass';
  await dbCreateUser({ username, password, role: 'admin' });
  this.cookie = await loginAndGetCookie(username, password);
  assert.ok(this.cookie, 'Failed to get JWT cookie for admin');
});

// ============================================================
// GIVEN — issue setup
// ============================================================

Given('an issue titled {string} exists in the system', async function (title) {
  this.currentIssue = await dbCreateIssue({ title });
});

Given('an issue exists with status {string}', async function (status) {
  this.currentIssue = await dbCreateIssue({ title: `Issue status=${status}` });
  // status starts as "available" by default; no change needed unless in_progress/finished
});

Given('an unassigned issue exists', async function () {
  this.currentIssue = await dbCreateIssue({ title: 'Unassigned issue' });
});

Given('a deletable issue exists', async function () {
  this.currentIssue = await dbCreateIssue({ title: 'Deletable issue' });
});

Given('an issue exists and is assigned to a user', async function () {
  // Create a target user
  const username = uid('assign_target');
  const userRow = await dbCreateUser({
    username,
    password: 'pass123',
    role: 'user',
  });
  this.targetUser = userRow;

  // Create the issue and assign it (admin role needed in service)
  this.currentIssue = await dbCreateIssue({ title: 'Assignable issue' });
  const result = await issueService.assignIssueService(
    this.currentIssue.public_id,
    this.targetUser.public_id,
    'admin'
  );
  assert.ok(result.success, 'Pre-condition: failed to assign issue');
});

Given('the issue status is {string}', async function (status) {
  // advance status from current to the given value
  const result = await issueService.updateStatusService(
    this.currentIssue.public_id,
    status
  );
  assert.ok(
    result.success,
    `Pre-condition: failed to set issue status to "${status}": ${result.error}`
  );
});

Given('an issue exists that has been completed', async function () {
  // Create → assign → in_progress → finished
  const username = uid('done_user');
  const userRow = await dbCreateUser({
    username,
    password: 'pass123',
    role: 'user',
  });
  this.currentIssue = await dbCreateIssue({ title: 'Completed issue' });
  await issueService.assignIssueService(
    this.currentIssue.public_id,
    userRow.public_id,
    'admin'
  );
  await issueService.updateStatusService(
    this.currentIssue.public_id,
    'in_progress'
  );
  await issueService.updateStatusService(
    this.currentIssue.public_id,
    'finished'
  );
});

Given(
  'an unassigned issue exists with status {string}',
  async function (status) {
    this.currentIssue = await dbCreateIssue({
      title: `Unassigned status=${status}`,
    });
    // "available" is the default — nothing more needed
  }
);

Given('a finished issue exists', async function () {
  const username = uid('fin_user');
  const userRow = await dbCreateUser({
    username,
    password: 'pass123',
    role: 'user',
  });
  this.currentIssue = await dbCreateIssue({ title: 'Finished issue' });
  await issueService.assignIssueService(
    this.currentIssue.public_id,
    userRow.public_id,
    'admin'
  );
  await issueService.updateStatusService(
    this.currentIssue.public_id,
    'in_progress'
  );
  await issueService.updateStatusService(
    this.currentIssue.public_id,
    'finished'
  );
});

Given('a registered user exists to be assigned', async function () {
  const username = uid('target_user');
  const row = await dbCreateUser({
    username,
    password: 'pass123',
    role: 'user',
  });
  this.targetUser = row;
});

// ============================================================
// WHEN — HTTP calls
// ============================================================

When(
  'I create an issue with title {string}, description {string}, and priority {string}',
  async function (title, description, priority) {
    this.response = await this.authPost('/issues', {
      title,
      description,
      priority,
    });
    // Track for cleanup
    if (this.response.body?.issue?.public_id) {
      created.issueIds.push(this.response.body.issue.public_id);
      this.currentIssue = this.response.body.issue;
    }
  }
);

When('I request the list of all issues', async function () {
  this.response = await this.authGet('/issues');
});

When('I update the issue status to {string}', async function (newStatus) {
  this.response = await this.authPatch(
    `/issues/${this.currentIssue.public_id}/status`,
    { status: newStatus }
  );
});

When('I assign the issue to that user', async function () {
  this.response = await this.authPatch(
    `/issues/${this.currentIssue.public_id}/assign`,
    { userId: this.targetUser.public_id }
  );
});

When('I delete that issue', async function () {
  this.response = await this.authDelete(
    `/issues/${this.currentIssue.public_id}`
  );
  // Remove from cleanup if deleted successfully
  if (this.response.status === 200) {
    const idx = created.issueIds.indexOf(this.currentIssue.public_id);
    if (idx > -1) created.issueIds.splice(idx, 1);
  }
});

// ============================================================
// THEN — assertions
// ============================================================

Then(
  'the created issue should have status {string}',
  function (expectedStatus) {
    const issue = this.response.body.issue;
    assert.ok(issue, 'Expected response body to contain "issue" object');
    assert.strictEqual(
      issue.status,
      expectedStatus,
      `Expected issue.status to be "${expectedStatus}", got "${issue.status}"`
    );
  }
);

Then(
  'the created issue should have priority {string}',
  function (expectedPriority) {
    const issue = this.response.body.issue;
    assert.strictEqual(
      issue.priority,
      expectedPriority,
      `Expected issue.priority to be "${expectedPriority}", got "${issue.priority}"`
    );
  }
);

Then('the created issue should contain a {string}', function (field) {
  const issue = this.response.body.issue;
  assert.ok(issue, 'Expected response body to contain "issue" object');
  assert.ok(
    issue[field] !== undefined && issue[field] !== null,
    `Expected issue to contain field "${field}"`
  );
});

Then(
  'the response body should contain an array field {string}',
  function (field) {
    const value = this.response.body[field];
    assert.ok(Array.isArray(value), `Expected body.${field} to be an array`);
  }
);

Then('the issue titled {string} should appear in the list', function (title) {
  const issues = this.response.body.issues;
  assert.ok(Array.isArray(issues), 'Expected issues array in response');
  const found = issues.find((i) => i.title === title);
  assert.ok(found, `Expected issue titled "${title}" to appear in the list`);
});

Then(
  'the updated issue should have status {string}',
  function (expectedStatus) {
    const issue = this.response.body.issue;
    assert.ok(issue, 'Expected response body to contain "issue" object');
    assert.strictEqual(issue.status, expectedStatus);
  }
);

Then('the updated issue should have a {string} timestamp', function (field) {
  const issue = this.response.body.issue;
  assert.ok(issue, 'Expected response body to contain "issue" object');
  assert.ok(
    issue[field] !== undefined && issue[field] !== null,
    `Expected issue.${field} to be set`
  );
});

Then(
  'the response body {string} should contain {string}',
  function (field, substring) {
    const value = this.response.body[field];
    assert.ok(
      typeof value === 'string' && value.includes(substring),
      `Expected body.${field} ("${value}") to contain "${substring}"`
    );
  }
);

Then(
  'the assigned issue {string} should match the user publicId',
  function (field) {
    const issue = this.response.body.issue;
    assert.ok(issue, 'Expected response body to contain "issue" object');
    assert.strictEqual(
      issue[field],
      this.targetUser.public_id,
      `Expected issue.${field} to be ${this.targetUser.public_id}, got ${issue[field]}`
    );
  }
);

Then('the deleted issue data should be returned', function () {
  const issue = this.response.body.issue;
  assert.ok(issue, 'Expected deleted issue data in response body');
  assert.ok(issue.public_id, 'Expected deleted issue to have a public_id');
  assert.ok(issue.title, 'Expected deleted issue to have a title');
});
