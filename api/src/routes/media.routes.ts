import { Router } from 'express';

import {
  deleteMediaController,
  getMediaByIdController,
  getMediaController,
  updateMediaController,
  uploadMediaController,
} from '../controllers/media.controller';

import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';
import { uploadImage } from '../middlewares/upload.middleware';
import { validate } from '../middlewares/validate.middleware';

import { updateMediaValidator, uploadMediaValidator } from '../validators/media.validators';

const router = Router();

/*
 * ============================================================
 * MEDIA LIBRARY
 * ============================================================
 */

/**
 * GET /media
 *
 * Admin:
 * - List media
 * - Pagination
 * - Filter by folder
 */
router.get('/', authMiddleware, adminMiddleware, getMediaController);

/**
 * POST /media/upload
 *
 * Admin:
 * - Upload image
 * - Store asset in Cloudinary
 * - Create Media Library record
 */
router.post(
  '/upload',
  authMiddleware,
  adminMiddleware,
  uploadImage.single('file'),
  validate(uploadMediaValidator),
  uploadMediaController,
);

/**
 * GET /media/:id
 *
 * Admin:
 * - Get single media asset
 */
router.get('/:id', authMiddleware, adminMiddleware, getMediaByIdController);

/**
 * PATCH /media/:id
 *
 * Admin:
 * - Update media metadata
 * - Currently altText
 */
router.patch(
  '/:id',
  authMiddleware,
  adminMiddleware,
  validate(updateMediaValidator),
  updateMediaController,
);

/**
 * DELETE /media/:id
 *
 * Admin:
 * - Delete media only when not used
 * - Removes Cloudinary asset
 * - Removes Media Library record
 */
router.delete('/:id', authMiddleware, adminMiddleware, deleteMediaController);

export default router;
