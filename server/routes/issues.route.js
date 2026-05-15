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
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [available, in_progress, finished]
 *     responses:
 *       200:
 *         description: Status updated
 *       400:
 *         description: Invalid transition or validation error
 *       404:
 *         description: Issue not found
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
