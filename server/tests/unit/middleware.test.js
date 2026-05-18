/**
 * ============================================================
 * Unit Tests — Middleware
 * auth.middleware.js + admin.middleware.js
 * Personal Issue Tracker — SaaS Prototype
 * ============================================================
 * TRUE unit tests — NO database, ALL dependencies mocked.
 *
 * Traces: FR-ST-02 (authMiddleware) · FR-ST-10 / FR-UC-05 (adminMiddleware)
 * Run:    npx jest --config=jest.config.cjs tests/unit/middleware.test.js
 * ============================================================
 */

// ── Mock jwt and env ─────────────────────────────────────────
jest.mock('jsonwebtoken', () => ({
  verify: jest.fn(),
}));

jest.mock('../../config/env.js', () => ({
  env: { jwtSecret: 'test_secret' },
}));

import jwt from 'jsonwebtoken';
import { authMiddleware }  from '../../middleware/auth.middleware.js';
import { adminMiddleware } from '../../middleware/admin.middleware.js';

beforeEach(() => jest.clearAllMocks());

// ── Helper: mock Express req / res / next ────────────────────
function mockReqResNext(cookieToken = null) {
  const req = {
    cookies: cookieToken ? { token: cookieToken } : {},
    user: undefined,
  };
  const res = {
    status: jest.fn().mockReturnThis(),
    json:   jest.fn().mockReturnThis(),
  };
  const next = jest.fn();
  return { req, res, next };
}

// ============================================================
// authMiddleware   —   FR-ST-02
// ============================================================

describe('authMiddleware — FR-ST-02', () => {

  describe('when no token cookie is present', () => {
    it('responds with HTTP 401', () => {
      const { req, res, next } = mockReqResNext(null);

      authMiddleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
    });

    it('responds with success: false and "No token provided"', () => {
      const { req, res, next } = mockReqResNext(null);

      authMiddleware(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error:   'No token provided',
      });
    });

    it('does NOT call next()', () => {
      const { req, res, next } = mockReqResNext(null);

      authMiddleware(req, res, next);

      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('when token is invalid or expired', () => {
    it('responds with HTTP 401 when jwt.verify throws', () => {
      jwt.verify.mockImplementation(() => { throw new Error('invalid token'); });
      const { req, res, next } = mockReqResNext('bad.token.here');

      authMiddleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
    });

    it('responds with "Invalid Token"', () => {
      jwt.verify.mockImplementation(() => { throw new Error('jwt expired'); });
      const { req, res, next } = mockReqResNext('expired.token');

      authMiddleware(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error:   'Invalid Token',
      });
    });

    it('does NOT call next()', () => {
      jwt.verify.mockImplementation(() => { throw new Error('bad'); });
      const { req, res, next } = mockReqResNext('bad.token');

      authMiddleware(req, res, next);

      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('when token is valid (happy path)', () => {
    const DECODED = { userId: 'uuid-001', role: 'user' };

    beforeEach(() => {
      jwt.verify.mockReturnValue(DECODED);
    });

    it('calls next() to proceed to the route handler', () => {
      const { req, res, next } = mockReqResNext('valid.jwt.token');

      authMiddleware(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
    });

    it('attaches the decoded payload to req.user', () => {
      const { req, res, next } = mockReqResNext('valid.jwt.token');

      authMiddleware(req, res, next);

      expect(req.user).toEqual(DECODED);
    });

    it('does NOT call res.status or res.json', () => {
      const { req, res, next } = mockReqResNext('valid.jwt.token');

      authMiddleware(req, res, next);

      expect(res.status).not.toHaveBeenCalled();
      expect(res.json).not.toHaveBeenCalled();
    });

    it('verifies the token with the correct secret', () => {
      const { req, res, next } = mockReqResNext('valid.jwt.token');

      authMiddleware(req, res, next);

      expect(jwt.verify).toHaveBeenCalledWith('valid.jwt.token', 'test_secret');
    });
  });
});

// ============================================================
// adminMiddleware   —   FR-ST-10, FR-UC-05
// ============================================================

describe('adminMiddleware — FR-ST-10 / FR-UC-05', () => {

  describe('when req.user is not set (no prior auth)', () => {
    it('responds with HTTP 401', () => {
      const { req, res, next } = mockReqResNext();
      req.user = undefined;

      adminMiddleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
    });

    it('responds with "Unauthorized"', () => {
      const { req, res, next } = mockReqResNext();
      req.user = undefined;

      adminMiddleware(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error:   'Unauthorized',
      });
    });

    it('does NOT call next()', () => {
      const { req, res, next } = mockReqResNext();
      req.user = undefined;

      adminMiddleware(req, res, next);

      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('when user role is "user" (Regular User)', () => {
    it('responds with HTTP 403', () => {
      const { req, res, next } = mockReqResNext();
      req.user = { userId: 'uuid-002', role: 'user' };

      adminMiddleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
    });

    it('responds with "Forbidden"', () => {
      const { req, res, next } = mockReqResNext();
      req.user = { userId: 'uuid-002', role: 'user' };

      adminMiddleware(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error:   'Forbidden',
      });
    });

    it('does NOT call next()', () => {
      const { req, res, next } = mockReqResNext();
      req.user = { userId: 'uuid-002', role: 'user' };

      adminMiddleware(req, res, next);

      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('when user role is "admin" (Administrator)', () => {
    it('calls next() to proceed', () => {
      const { req, res, next } = mockReqResNext();
      req.user = { userId: 'uuid-admin', role: 'admin' };

      adminMiddleware(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
    });

    it('does NOT call res.status or res.json', () => {
      const { req, res, next } = mockReqResNext();
      req.user = { userId: 'uuid-admin', role: 'admin' };

      adminMiddleware(req, res, next);

      expect(res.status).not.toHaveBeenCalled();
      expect(res.json).not.toHaveBeenCalled();
    });
  });
});