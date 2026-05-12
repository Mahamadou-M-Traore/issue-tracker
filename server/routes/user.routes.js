import { Router } from 'express';

import { getProfile } from '../controllers/user.controllers.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/profile', authMiddleware, getProfile);

export default router;
