import { Router } from 'express';

import {
  getProfile,
  getUsersFullNames,
} from '../controllers/users.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
//import { adminMiddleware } from '../middleware/admin.middleware.js';

const router = Router();

/**
 * @openapi
 * /users/profile:
 *   get:
 *     summary: Get current authenticated user profile
 *     description: Returns decoded JWT user information. Requires authentication cookie.
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 user:
 *                   type: object
 *                   properties:
 *                     userId:
 *                       type: string
 *                     role:
 *                       type: string
 *       401:
 *         description: Unauthorized (missing or invalid token)
 */
router.get('/profile', authMiddleware, getProfile);

/**
 * @openapi
 * /users:
 *   get:
 *     summary: Retrieve all users' public IDs and full names
 *     description: Returns a list of all users with their public_id (UUID) and full_name fields. Requires authentication via httpOnly cookie.
 *     responses:
 *       200:
 *         description: Successfully retrieved users
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 users:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       public_id:
 *                         type: string
 *                         format: uuid
 *                         example: "550e8400-e29b-41d4-a716-446655440000"
 *                       full_name:
 *                         type: string
 *                         example: "John Doe"
 *       401:
 *         description: Unauthenticated (missing or invalid session cookie)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Unauthenticated"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Internal Server Error"
 */
router.get('/', authMiddleware, getUsersFullNames);

/**
 * originally get all Users required admin privelege.
 *    with this error:
 *       403:
 *         description: Authenticated but not authorized (admin required)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Forbidden"
 */

export default router;
