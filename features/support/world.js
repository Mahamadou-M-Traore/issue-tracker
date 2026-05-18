// ============================================================
// features/support/world.js
// Shared state and utilities for all BDD step definitions
// ============================================================

import { setWorldConstructor, World } from '@cucumber/cucumber';
import request from 'supertest';
import app from '../../server/app.js';
import pool from '../../server/db/pool.js';
import argon2 from 'argon2';
import * as authRepo from '../../server/repositories/auth.repository.js';
import * as issueRepo from '../../server/repositories/issues.repository.js';

// ── Tracking for cleanup after test suite ────────────────────
export const created = {
  usernames: [],
  issueIds:  [],
};

// ── Helper: unique ID per run ────────────────────────────────
const RUN = Date.now();
let counter = 0;
export function uid(prefix = 'bdd') {
  return `${prefix}_${RUN}_${++counter}`;
}

// ── Helper: create a user directly in DB ─────────────────────
export async function dbCreateUser({ username, password, role = 'user', fullName = 'BDD User' }) {
  created.usernames.push(username);
  const hash = await argon2.hash(password);
  const row  = await authRepo.createUser({ username, passwordHash: hash, role, fullName });
  return row; // { public_id, role, created_at }
}

// ── Helper: create an issue directly in DB ───────────────────
export async function dbCreateIssue({ title = 'BDD Issue', description = 'auto', priority = 'medium' } = {}) {
  const issue = await issueRepo.createIssue({ title, description, priority });
  created.issueIds.push(issue.public_id);
  return issue;
}

// ── Helper: login and return cookie string ───────────────────
export async function loginAndGetCookie(username, password) {
  const res = await request(app)
    .post('/auth/login')
    .send({ username, password });

  const cookieHeader = res.headers['set-cookie'];
  if (!cookieHeader) return null;
  return Array.isArray(cookieHeader) ? cookieHeader[0] : cookieHeader;
}

// ============================================================
// Cucumber World class — holds state for ONE scenario
// ============================================================
class PitWorld extends World {
  constructor(options) {
    super(options);

    this.app     = app;        // Express app for supertest
    this.request = request;    // supertest

    // Scenario-level state (reset per scenario automatically)
    this.response      = null;   // last HTTP response
    this.cookie        = null;   // JWT cookie for auth'd requests
    this.currentIssue  = null;   // issue created in this scenario
    this.targetUser    = null;   // user to assign to

    // Expose helpers
    this.uid           = uid;
    this.dbCreateUser  = dbCreateUser;
    this.dbCreateIssue = dbCreateIssue;
    this.loginAndGetCookie = loginAndGetCookie;
  }

  // Convenience: make an authenticated request
  authGet(path) {
    return this.request(this.app).get(path).set('Cookie', this.cookie);
  }
  authPost(path, body) {
    return this.request(this.app).post(path).set('Cookie', this.cookie).send(body);
  }
  authPatch(path, body) {
    return this.request(this.app).patch(path).set('Cookie', this.cookie).send(body);
  }
  authDelete(path) {
    return this.request(this.app).delete(path).set('Cookie', this.cookie);
  }
}

setWorldConstructor(PitWorld);
