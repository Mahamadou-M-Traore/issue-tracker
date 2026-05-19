import { Given, When, Then } from '@cucumber/cucumber';
import request from 'supertest';
import assert from 'assert';
import { created, dbCreateUser } from '../support/world.js';

Given('the registration endpoint is available', function () {
  // No setup needed — app is always available
});

Given('the login endpoint is available', function () {
  // No setup needed
});

Given(
  'a user with username {string} already exists',
  async function (username) {
    created.usernames.push(username);
    try {
      await dbCreateUser({ username, password: 'existingpass' });
    } catch {
      // already exists — that's fine
    }
  }
);

Given(
  'a registered user with username {string} and password {string}',
  async function (username, password) {
    created.usernames.push(username);
    await dbCreateUser({ username, password });
  }
);

When(
  'I register with username {string}, fullName {string}, and password {string}',
  async function (username, fullName, password) {
    if (username) created.usernames.push(username);

    this.response = await request(this.app)
      .post('/auth/register')
      .send({ username, fullName, password });
  }
);

When(
  'I log in with username {string} and password {string}',
  async function (username, password) {
    this.response = await request(this.app)
      .post('/auth/login')
      .send({ username, password });
  }
);

Then('the response status should be {int}', function (expectedStatus) {
  assert.strictEqual(
    this.response.status,
    expectedStatus,
    `Expected status ${expectedStatus}, got ${this.response.status}. Body: ${JSON.stringify(this.response.body)}`
  );
});

Then(
  'the response body should have {string} equal to {string}',
  function (field, value) {
    const actual = this.response.body[field];
    let expected;

    if (value === 'true') expected = true;
    else if (value === 'false') expected = false;
    else if (!Number.isNaN(Number(value)) && value.trim() !== '')
      expected = Number(value);
    else expected = value;

    assert.deepStrictEqual(
      actual,
      expected,
      `Expected body.${field} to be ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`
    );
  }
);

Then('the response body should contain a {string}', function (field) {
  assert.ok(
    this.response.body[field] !== undefined &&
      this.response.body[field] !== null,
    `Expected body to contain field "${field}", got: ${JSON.stringify(this.response.body)}`
  );
});

Then(
  'the response should set an HTTP-only cookie named {string}',
  function (cookieName) {
    const cookieHeader = this.response.headers['set-cookie'];
    assert.ok(cookieHeader, 'Expected a Set-Cookie header in the response');

    const cookies = Array.isArray(cookieHeader) ? cookieHeader : [cookieHeader];
    const found = cookies.some((c) => c.startsWith(`${cookieName}=`));
    assert.ok(found, `Expected an HTTP-only cookie named "${cookieName}"`);

    const isHttpOnly = cookies.some(
      (c) =>
        c.startsWith(`${cookieName}=`) && c.toLowerCase().includes('httponly')
    );
    assert.ok(isHttpOnly, `Expected cookie "${cookieName}" to be HttpOnly`);
  }
);
