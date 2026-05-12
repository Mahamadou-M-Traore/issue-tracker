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

router.get('/', getAllIssues);
router.get('/:publicId', getIssueById);

router.post('/', createIssue);

router.patch('/:publicId/status', updateIssueStatus);
router.patch('/:publicId/assign', adminMiddleware, assignIssue);
router.delete('/:publicId', adminMiddleware, deleteIssue);

export default router;
