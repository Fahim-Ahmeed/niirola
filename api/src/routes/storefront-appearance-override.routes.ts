import { Router } from 'express';

import {
  getAppearanceOverrideController,
  upsertAppearanceOverrideController,
  updateAppearanceOverrideController,
  deleteAppearanceOverrideController,
  searchAppearanceTargetsController,
} from '../controllers/storefront-appearance-override.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';

const router = Router();

/*
 * ============================================================
 * SEARCH EXISTING ENTITIES
 * ============================================================
 *
 * IMPORTANT:
 * Keep this route before /:targetType/:targetId
 * to avoid route conflicts.
 *
 * Supported target types:
 * - product
 * - banner
 * - bundle
 * - category
 * - brand
 */

router.get(
  '/search',
  adminAuthMiddleware,
  searchAppearanceTargetsController,
);

/*
 * ============================================================
 * GET ONE
 * ============================================================
 */

router.get(
  '/:targetType/:targetId',
  adminAuthMiddleware,
  getAppearanceOverrideController,
);

/*
 * ============================================================
 * CREATE / UPSERT
 * ============================================================
 */

router.post(
  '/',
  adminAuthMiddleware,
  upsertAppearanceOverrideController,
);

/*
 * ============================================================
 * UPDATE
 * ============================================================
 */

router.patch(
  '/:targetType/:targetId',
  adminAuthMiddleware,
  updateAppearanceOverrideController,
);

/*
 * ============================================================
 * RESET
 * ============================================================
 */

router.delete(
  '/:targetType/:targetId',
  adminAuthMiddleware,
  deleteAppearanceOverrideController,
);

export default router;