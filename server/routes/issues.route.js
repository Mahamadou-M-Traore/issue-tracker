import { Router } from 'express';
import {
  getAllIssues,
  getIssueById,
  createIssue,
  updateIssueStatus,
  assignIssue,
  deleteIssue,
} from '../controllers/issues.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { adminMiddleware } from '../middleware/admin.middleware.js';

const router = Router();

/**
 * All issue routes require authentication
 */
router.use(authMiddleware);

/**
 * @openapi
 * /issues:
 *   get:
 *     summary: Get all issues
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: List of issues
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 issues:
 *                   type: array
 *                   items:
 *                     type: object
 */
router.get('/', getAllIssues);

/**
 * @openapi
 * /issues/{publicId}:
 *   get:
 *     summary: Get issue by ID
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: publicId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Issue found
 *       404:
 *         description: Issue not found
 */
router.get('/:publicId', getIssueById);

/**
 * @openapi
 * /issues:
 *   post:
 *     summary: Create new issue
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, description, priority]
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high]
 *     responses:
 *       201:
 *         description: Issue created
 *       400:
 *         description: Invalid input
 */
router.post('/', createIssue);

/**
 * @openapi
 * /issues/{publicId}/status:
 *   patch:
 *     summary: Update issue status
 *     security:
 *       - cookieAuth: []
 *     tags:
 *       - Issues
 *     parameters:
 *       - in: path
 *         name: publicId
 *         required: true
 *         description: Public ID of the issue
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum:
 *                   - available
 *                   - in_progress
 *                   - finished
 *                 example: in_progress
 *     responses:
 *       200:
 *         description: Status updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *
 *       400:
 *         description: Invalid status transition or validation error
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
 *                   example: Invalid status transition
 *
 *       403:
 *         description: Issue is not assigned to current user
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
 *                   example: Issue not assigned to current user
 *
 *       404:
 *         description: Issue not found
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
 *                   example: Issue not found
 *
 *       409:
 *         description: Issue is not assigned to anyone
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
 *                   example: Issue is not assigned to anyone
 *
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
 *                   example: Internal Server Error
 */
router.patch('/:publicId/status', updateIssueStatus);

/**
 * @openapi
 * /issues/{publicId}/assign:
 *   patch:
 *     summary: Assign issue to a user (admin only)
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: publicId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userId]
 *             properties:
 *               userId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Issue assigned
 *       403:
 *         description: Forbidden (non-admin or invalid action)
 *       404:
 *         description: Issue or user not found
 */
router.patch('/:publicId/assign', adminMiddleware, assignIssue);

/**
 * @openapi
 * /issues/{publicId}:
 *   delete:
 *     summary: Delete issue (admin only)
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: publicId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Issue deleted
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Issue not found
 */
router.delete('/:publicId', adminMiddleware, deleteIssue);

export default router;
