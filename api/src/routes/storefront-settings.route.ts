import { Router } from 'express';

import {
  getStorefrontSettingsController,
  getAdminStorefrontSettingsController,
  updateStorefrontSettingsController,
} from '../controllers/storefront-settings.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';

const router = Router();

router.get('/', getStorefrontSettingsController);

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