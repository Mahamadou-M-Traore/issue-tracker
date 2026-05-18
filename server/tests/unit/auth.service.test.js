/**
 * ============================================================
 * Unit Tests — auth.service.js
 * Personal Issue Tracker — SaaS Prototype
 * ============================================================
 * These are TRUE unit tests:
 *   - NO real database connection
 *   - NO network calls
 *   - ALL dependencies mocked with jest.mock()
 *   - Tests ONE unit (auth.service) in complete isolation
 *
 * Traces: FR-ST-01 (Registration) · FR-ST-02 (Login)
 * Run:    npx jest --config=jest.config.cjs tests/unit/auth.service.test.js
 * ============================================================
 */

// ── Mock all external dependencies BEFORE imports ───────────
jest.mock('argon2', () => ({
  hash:   jest.fn(),
  verify: jest.fn(),
}));

jest.mock('jsonwebtoken', () => ({
  sign: jest.fn(),
}));

jest.mock('../../repositories/auth.repository.js', () => ({
  findByUsername: jest.fn(),
  createUser:     jest.fn(),
}));

jest.mock('../../config/env.js', () => ({
  env: { jwtSecret: 'test_secret_key' },
}));

// ── Imports (after mocks) ─────────────────────────────────────
import argon2           from 'argon2';
import jwt              from 'jsonwebtoken';
import * as authRepo    from '../../repositories/auth.repository.js';
import { registerUser, loginUser } from '../../services/auth.service.js';

// ── Reset mocks before each test ─────────────────────────────
beforeEach(() => {
  jest.clearAllMocks();
});

// ============================================================
// registerUser()   —   FR-ST-01
// ============================================================

describe('registerUser() — FR-ST-01', () => {

  describe('when username is already taken', () => {
    it('returns success: false with "Username Already Exists." error', async () => {
      // Arrange
      authRepo.findByUsername.mockResolvedValue({ username: 'alice' }); // user exists

      // Act
      const result = await registerUser({
        username: 'alice',
        password: 'pass123',
        fullName: 'Alice Smith',
      });

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBe('Username Already Exists.');
    });

    it('does NOT call argon2.hash (no unnecessary work)', async () => {
      authRepo.findByUsername.mockResolvedValue({ username: 'alice' });

      await registerUser({ username: 'alice', password: 'pass', fullName: 'A' });

      expect(argon2.hash).not.toHaveBeenCalled();
    });

    it('does NOT call createUser (no record created)', async () => {
      authRepo.findByUsername.mockResolvedValue({ username: 'alice' });

      await registerUser({ username: 'alice', password: 'pass', fullName: 'A' });

      expect(authRepo.createUser).not.toHaveBeenCalled();
    });
  });

  describe('when username is available (happy path)', () => {
    beforeEach(() => {
      authRepo.findByUsername.mockResolvedValue(null); // username free
      argon2.hash.mockResolvedValue('$argon2id$hashed_password');
      authRepo.createUser.mockResolvedValue({
        public_id:  'uuid-001',
        role:       'user',
        created_at: '2026-05-18T10:00:00Z',
      });
    });

    it('returns success: true', async () => {
      const result = await registerUser({
        username: 'bob',
        password: 'securepass',
        fullName: 'Bob Jones',
      });

      expect(result.success).toBe(true);
    });

    it('returns the publicId from the database', async () => {
      const result = await registerUser({
        username: 'bob',
        password: 'securepass',
        fullName: 'Bob Jones',
      });

      expect(result.publicId).toBe('uuid-001');
    });

    it('returns role "user" (default role)', async () => {
      const result = await registerUser({
        username: 'bob',
        password: 'securepass',
        fullName: 'Bob Jones',
      });

      expect(result.role).toBe('user');
    });

    it('returns a createdAt timestamp', async () => {
      const result = await registerUser({
        username: 'bob',
        password: 'securepass',
        fullName: 'Bob Jones',
      });

      expect(result.createdAt).toBeDefined();
    });

    it('hashes the password with argon2 before storing', async () => {
      await registerUser({
        username: 'bob',
        password: 'securepass',
        fullName: 'Bob Jones',
      });

      expect(argon2.hash).toHaveBeenCalledTimes(1);
      expect(argon2.hash).toHaveBeenCalledWith('securepass');
    });

    it('calls createUser with the hashed password (never plain text)', async () => {
      await registerUser({
        username: 'bob',
        password: 'securepass',
        fullName: 'Bob Jones',
      });

      expect(authRepo.createUser).toHaveBeenCalledWith(
        expect.objectContaining({
          username:     'bob',
          passwordHash: '$argon2id$hashed_password',
          role:         'user',
          fullName:     'Bob Jones',
        })
      );
    });

    it('first checks if username exists before creating', async () => {
      await registerUser({
        username: 'bob',
        password: 'securepass',
        fullName: 'Bob Jones',
      });

      const findOrder   = authRepo.findByUsername.mock.invocationCallOrder[0];
      const createOrder = authRepo.createUser.mock.invocationCallOrder[0];
      expect(findOrder).toBeLessThan(createOrder);
    });
  });
});

// ============================================================
// loginUser()   —   FR-ST-02
// ============================================================

describe('loginUser() — FR-ST-02', () => {

  describe('when username does not exist', () => {
    it('returns success: false with "Invalid Credentials." (no username disclosure)', async () => {
      authRepo.findByUsername.mockResolvedValue(null);

      const result = await loginUser({
        username: 'ghost',
        password: 'anypass',
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid Credentials.');
    });

    it('does NOT call argon2.verify (no unnecessary work)', async () => {
      authRepo.findByUsername.mockResolvedValue(null);

      await loginUser({ username: 'ghost', password: 'pass' });

      expect(argon2.verify).not.toHaveBeenCalled();
    });

    it('does NOT return a token', async () => {
      authRepo.findByUsername.mockResolvedValue(null);

      const result = await loginUser({ username: 'ghost', password: 'pass' });

      expect(result.token).toBeUndefined();
    });
  });

  describe('when password is wrong', () => {
    it('returns success: false with "Invalid Credentials."', async () => {
      authRepo.findByUsername.mockResolvedValue({
        public_id:     'uuid-002',
        role:          'user',
        password_hash: '$argon2id$correct_hash',
      });
      argon2.verify.mockResolvedValue(false); // wrong password

      const result = await loginUser({
        username: 'alice',
        password: 'wrongpassword',
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid Credentials.');
    });

    it('does NOT return a token', async () => {
      authRepo.findByUsername.mockResolvedValue({
        public_id:     'uuid-002',
        role:          'user',
        password_hash: '$argon2id$correct_hash',
      });
      argon2.verify.mockResolvedValue(false);

      const result = await loginUser({
        username: 'alice',
        password: 'wrong',
      });

      expect(result.token).toBeUndefined();
    });

    it('calls argon2.verify with the stored hash', async () => {
      authRepo.findByUsername.mockResolvedValue({
        public_id:     'uuid-002',
        role:          'user',
        password_hash: '$argon2id$stored_hash',
      });
      argon2.verify.mockResolvedValue(false);

      await loginUser({ username: 'alice', password: 'attempt' });

      expect(argon2.verify).toHaveBeenCalledWith('$argon2id$stored_hash', 'attempt');
    });
  });

  describe('when credentials are correct (happy path)', () => {
    beforeEach(() => {
      authRepo.findByUsername.mockResolvedValue({
        public_id:     'uuid-003',
        role:          'user',
        password_hash: '$argon2id$correct_hash',
      });
      argon2.verify.mockResolvedValue(true);
      jwt.sign.mockReturnValue('mock.jwt.token');
    });

    it('returns success: true', async () => {
      const result = await loginUser({ username: 'alice', password: 'correct' });
      expect(result.success).toBe(true);
    });

    it('returns a signed JWT token', async () => {
      const result = await loginUser({ username: 'alice', password: 'correct' });
      expect(result.token).toBe('mock.jwt.token');
    });

    it('returns the user publicId', async () => {
      const result = await loginUser({ username: 'alice', password: 'correct' });
      expect(result.publicId).toBe('uuid-003');
    });

    it('returns the user role', async () => {
      const result = await loginUser({ username: 'alice', password: 'correct' });
      expect(result.role).toBe('user');
    });

    it('signs the JWT with the correct payload (userId + role)', async () => {
      await loginUser({ username: 'alice', password: 'correct' });

      expect(jwt.sign).toHaveBeenCalledWith(
        { userId: 'uuid-003', role: 'user' },
        'test_secret_key',
        expect.objectContaining({ expiresIn: '1d' })
      );
    });

    it('calls argon2.verify exactly once', async () => {
      await loginUser({ username: 'alice', password: 'correct' });
      expect(argon2.verify).toHaveBeenCalledTimes(1);
    });
  });

  describe('when user is an administrator', () => {
    it('includes role "admin" in the JWT payload', async () => {
      authRepo.findByUsername.mockResolvedValue({
        public_id:     'uuid-admin',
        role:          'admin',
        password_hash: '$argon2id$hash',
      });
      argon2.verify.mockResolvedValue(true);
      jwt.sign.mockReturnValue('admin.jwt.token');

      await loginUser({ username: 'admin', password: 'adminpass' });

      expect(jwt.sign).toHaveBeenCalledWith(
        { userId: 'uuid-admin', role: 'admin' },
        expect.any(String),
        expect.any(Object)
      );
    });
  });
});