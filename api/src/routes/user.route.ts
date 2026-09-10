import { Router } from 'express';
import { uploadImage } from '../middlewares/upload.middleware';
import {
  getProfile,
  updateProfileController,
  uploadProfileImageController,
  removeProfileImageController,
} from '../controllers/user.controller';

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
router.patch(
  '/me/profile-image',
  authMiddleware,
  uploadImage.single('file'),
  uploadProfileImageController,
);

router.delete('/me/profile-image', authMiddleware, removeProfileImageController);
