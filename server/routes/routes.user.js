import { Router } from 'express';

import { getProfile } from '../controllers/controllers.user.js';
import { authMiddleware } from '../middleware/middleware.auth.js';

const router = Router();

router.get('/profile', authMiddleware, getProfile);

export default router;
