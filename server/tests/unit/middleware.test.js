jest.mock('jsonwebtoken', () => ({
  verify: jest.fn(),
}));

jest.mock('../../config/env.js', () => ({
  env: { jwtSecret: 'test_secret' },
}));

import jwt from 'jsonwebtoken';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { adminMiddleware } from '../../middleware/admin.middleware.js';

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  console.error.mockRestore();
});

function mockReqResNext(cookieToken = null) {
  const req = {
    cookies: cookieToken ? { token: cookieToken } : {},
    user: undefined,
  };

  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };

  const next = jest.fn();

  return { req, res, next };
}

describe('authMiddleware — FR-ST-02', () => {
  describe('when no token cookie is present', () => {
    it('responds with HTTP 401', async () => {
      const { req, res, next } = mockReqResNext(null);

      await authMiddleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
    });

    it('responds with success: false and "No token provided"', async () => {
      const { req, res, next } = mockReqResNext(null);

      await authMiddleware(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'No token provided',
      });
    });

    it('does NOT call next()', async () => {
      const { req, res, next } = mockReqResNext(null);

      await authMiddleware(req, res, next);

      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('when token is invalid or expired', () => {
    it('responds with HTTP 401 when jwt.verify throws', async () => {
      jwt.verify.mockImplementation(() => {
        throw new Error('invalid token');
      });

      const { req, res, next } = mockReqResNext('bad.token.here');

      await authMiddleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
    });

    it('responds with "Invalid Token"', async () => {
      jwt.verify.mockImplementation(() => {
        throw new Error('jwt expired');
      });

      const { req, res, next } = mockReqResNext('expired.token');

      await authMiddleware(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Invalid Token',
      });
    });

    it('does NOT call next()', async () => {
      jwt.verify.mockImplementation(() => {
        throw new Error('bad');
      });

      const { req, res, next } = mockReqResNext('bad.token');

      await authMiddleware(req, res, next);

      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('when token is valid (happy path)', () => {
    const DECODED = { userId: 'uuid-001', role: 'user' };

    beforeEach(() => {
      jwt.verify.mockReturnValue(DECODED);
    });

    it('calls next() to proceed to the route handler', async () => {
      const { req, res, next } = mockReqResNext('valid.jwt.token');

      await authMiddleware(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
    });

    it('attaches the decoded payload to req.user', async () => {
      const { req, res, next } = mockReqResNext('valid.jwt.token');

      await authMiddleware(req, res, next);

      expect(req.user).toEqual(DECODED);
    });

    it('does NOT call res.status or res.json', async () => {
      const { req, res, next } = mockReqResNext('valid.jwt.token');

      await authMiddleware(req, res, next);

      expect(res.status).not.toHaveBeenCalled();
      expect(res.json).not.toHaveBeenCalled();
    });

    it('verifies the token with the correct secret', async () => {
      const { req, res, next } = mockReqResNext('valid.jwt.token');

      await authMiddleware(req, res, next);

      expect(jwt.verify).toHaveBeenCalledWith('valid.jwt.token', 'test_secret');
    });
  });
});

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
        error: 'Unauthorized',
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
        error: 'Forbidden',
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
