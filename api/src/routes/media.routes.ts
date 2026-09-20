import { Router } from 'express';

import {
  deleteMediaController,
  getMediaByIdController,
  getMediaController,
  getMediaUsageController,
  moveMediaController,
  updateMediaController,
  uploadMediaController,
} from '../controllers/media.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';
import { uploadImage } from '../middlewares/upload.middleware';
import { validate } from '../middlewares/validate.middleware';

import {
  getMediaQueryValidator,
  mediaIdParamValidator,
  moveMediaValidator,
  updateMediaValidator,
  uploadMediaValidator,
} from '../validators/media.validators';

const router = Router();

/*
 * ============================================================
 * GET MEDIA
 * ============================================================
 */

router.get('/', adminAuthMiddleware, validate(getMediaQueryValidator, 'query'), getMediaController);

/*
 * ============================================================
 * UPLOAD MEDIA
 * ============================================================
 */

router.post(
  '/upload',
  adminAuthMiddleware,
  uploadImage.single('file'),
  validate(uploadMediaValidator),
  uploadMediaController,
);

/*
 * ============================================================
 * MOVE MEDIA
 * ============================================================
 */

router.patch(
  '/:id/folder',
  adminAuthMiddleware,
  validate(mediaIdParamValidator, 'params'),
  validate(moveMediaValidator),
  moveMediaController,
);

/*
 * ============================================================
 * GET MEDIA USAGE
 * ============================================================
 *
 * IMPORTANT:
 * This route must come before /:id.
 */

router.get(
  '/:id/usage',
  adminAuthMiddleware,
  validate(mediaIdParamValidator, 'params'),
  getMediaUsageController,
);

/*
 * ============================================================
 * GET MEDIA BY ID
 * ============================================================
 */

router.get(
  '/:id',
  adminAuthMiddleware,
  validate(mediaIdParamValidator, 'params'),
  getMediaByIdController,
);

/*
 * ============================================================
 * UPDATE MEDIA
 * ============================================================
 */

router.patch(
  '/:id',
  adminAuthMiddleware,
  validate(mediaIdParamValidator, 'params'),
  validate(updateMediaValidator),
  updateMediaController,
);

/*
 * ============================================================
 * DELETE MEDIA
 * ============================================================
 */

router.delete(
  '/:id',
  adminAuthMiddleware,
  validate(mediaIdParamValidator, 'params'),
  deleteMediaController,
);

export default router;
