import { Router } from 'express';

import {
  getStorefrontSettingsController,
  getAdminStorefrontSettingsController,
  updateStorefrontSettingsController,
} from '../controllers/storefront-settings.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';

const router = Router();

/*
 * ============================================================
 * PUBLIC
 * ============================================================
 */

router.get(
  '/',
  getStorefrontSettingsController,
);

/*
 * ============================================================
 * ADMIN
 * ============================================================
 */

router.get(
  '/admin',
  adminAuthMiddleware,
  getAdminStorefrontSettingsController,
);

router.patch(
  '/',
  adminAuthMiddleware,
  updateStorefrontSettingsController,
);

export default router;