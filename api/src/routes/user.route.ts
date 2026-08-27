import { Router } from 'express';

import { getProfile, updateProfileController } from '../controllers/user.controller';

import { authMiddleware } from '../middlewares/auth.middleware';

import { getProfileOverview } from '../controllers/user-profile.controller';
const router = Router();

// ------------------------------------
// Current User Profile
// ------------------------------------

router.get('/me', authMiddleware, getProfile);

router.patch('/me', authMiddleware, updateProfileController);
router.get('/me/overview', authMiddleware, getProfileOverview);
export default router;
