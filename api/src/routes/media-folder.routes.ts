import { Router } from 'express';

import {
  createMediaFolderController,
  deleteMediaFolderController,
  getMediaFolderByIdController,
  getMediaFoldersController,
  updateMediaFolderController,
} from '../controllers/media-folder.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';
import { validate } from '../middlewares/validate.middleware';

import {
  createMediaFolderValidator,
  mediaFolderIdParamValidator,
  updateMediaFolderValidator,
} from '../validators/media-folder.validators';

const router = Router();

/**
 * GET /media/folders
 *
 * Fetch all active Media Library folders.
 */
router.get(
  '/',
  adminAuthMiddleware,
  getMediaFoldersController,
);

/**
 * POST /media/folders
 *
 * Create a custom Media Library folder.
 */
router.post(
  '/',
  adminAuthMiddleware,
  validate(createMediaFolderValidator),
  createMediaFolderController,
);

/**
 * GET /media/folders/:id
 *
 * Fetch a single Media Library folder.
 */
router.get(
  '/:id',
  adminAuthMiddleware,
  validate(mediaFolderIdParamValidator, 'params'),
  getMediaFolderByIdController,
);

/**
 * PATCH /media/folders/:id
 *
 * Rename/update a custom Media Library folder.
 */
router.patch(
  '/:id',
  adminAuthMiddleware,
  validate(mediaFolderIdParamValidator, 'params'),
  validate(updateMediaFolderValidator),
  updateMediaFolderController,
);

/**
 * DELETE /media/folders/:id
 *
 * Delete an empty custom Media Library folder.
 */
router.delete(
  '/:id',
  adminAuthMiddleware,
  validate(mediaFolderIdParamValidator, 'params'),
  deleteMediaFolderController,
);

export default router;