import pool from '../db/pool.js';
import * as repo from '../repositories/auth.repository.js';
import * as service from '../services/auth.service.js';
import argon2 from 'argon2';

afterAll(async () => {
  await pool.end();
});

describe.skip('Auth Repository', () => {
  const usernames = [];

  afterAll(async () => {
    // cleanup all test users created in this block
    if (usernames.length > 0) {
      await pool.query('DELETE FROM users WHERE username = ANY($1)', [
        usernames,
      ]);
    }
  });

  test('createUser should insert and return user (no password)', async () => {
    const username = `repo_${Date.now()}`;
    usernames.push(username);

    const result = await repo.createUser({
      username,
      passwordHash: 'hashed_password',
      role: 'user',
      fullName: 'full-name',
    });

    expect(result).toHaveProperty('public_id');
    expect(result).toHaveProperty('created_at');
    expect(result.role).toBe('user');
  });

  test('findByUsername should return inserted user', async () => {
    const username = usernames[0];

    const user = await repo.findByUsername(username);

    expect(user).toBeDefined();
    expect(user.username).toBe(username);
    expect(user.password_hash).toBeDefined();
  });
});

//
// AUTH SERVICES TESTS
//

describe.skip('Auth Service', () => {
  const usernames = [];

  afterAll(async () => {
    if (usernames.length > 0) {
      await pool.query('DELETE FROM users WHERE username = ANY($1)', [
        usernames,
      ]);
    }
  });

  // 1
  test('registerUser should create user with hashed password and default role', async () => {
    const username = `svc_${Date.now()}`;
    const password = 'plain_password';
    const fullName = 'full-name';
    usernames.push(username);

    const result = await service.registerUser({
      username,
      password,
      fullName,
    });

    expect(result.success).toBeTruthy();
    expect(result.publicId).toBeDefined();
    expect(result.role).toBeDefined();
    expect(result.role).toBe('user');
    expect(result.createdAt).toBeDefined();
  });

  // 2
  test('loginUser should return error for non-existent user', async () => {
    const result = await service.loginUser({
      username: 'does_not_exist',
      password: 'any',
    });

    expect(result.success).toBeFalsy();
    expect(result.success).toBe(false);
    expect(result.error).toBeDefined();
  });

  // 3
  test('loginUser should return error for wrong password', async () => {
    const username = `login_${Date.now()}`;
    usernames.push(username);

    const hashed = await argon2.hash('correct_password');

    await repo.createUser({
      username,
      passwordHash: hashed,
      role: 'user',
      fullName: 'full-name',
    });

    const result = await service.loginUser({
      username,
      password: 'wrong_password',
    });
    expect(result.success).toBeFalsy();
    expect(result.success).toBe(false);
    expect(result.error).toBeDefined();
  });

  // 4
  test('loginUser should return token and user for correct credentials', async () => {
    const username = `login_ok_${Date.now()}`;
    usernames.push(username);

    const plainPassword = 'plain_password';
    const hashed = await argon2.hash(plainPassword);

    await repo.createUser({
      username,
      passwordHash: hashed,
      role: 'user',
      fullName: 'full-name',
    });

    const result = await service.loginUser({
      username,
      password: plainPassword,
    });

    expect(result).not.toBeNull();
    expect(result.token).toBeDefined();
    expect(result.publicId).toBeDefined();
    expect(result.role).toBe('user');
  });
});
