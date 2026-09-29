import { Router } from 'express';

import {
  createBannerController,
  getBannersController,
  getBannerBySlugController,
  getBannerByIdController,
  getAdminBannersController,
  getAdminBannerByIdController,
  updateBannerController,
  deactivateBannerController,
  activateBannerController,
  deleteBannerController,
} from '../controllers/banner.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';

const router = Router();

/* =========================================================
   PUBLIC
   ========================================================= */

// GET /banners
router.get('/', getBannersController);
// GET /banners/slug/:slug

router.get(
  '/slug/:slug',
  getBannerBySlugController,
);

/* =========================================================
   ADMIN
   ========================================================= */

// GET /banners/admin
router.get(
  '/admin',
  adminAuthMiddleware,
  getAdminBannersController,
);

// GET /banners/admin/:id
router.get(
  '/admin/:id',
  adminAuthMiddleware,
  getAdminBannerByIdController,
);

// POST /banners
router.post(
  '/',
  adminAuthMiddleware,
  createBannerController,
);

// PATCH /banners/:id
router.patch(
  '/:id',
  adminAuthMiddleware,
  updateBannerController,
);

// PATCH /banners/:id/deactivate
router.patch(
  '/:id/deactivate',
  adminAuthMiddleware,
  deactivateBannerController,
);

// PATCH /banners/:id/activate
router.patch(
  '/:id/activate',
  adminAuthMiddleware,
  activateBannerController,
);

// DELETE /banners/:id
router.delete(
  '/:id',
  adminAuthMiddleware,
  deleteBannerController,
);

/* =========================================================
   PUBLIC - SINGLE BANNER
   ========================================================= */

// GET /banners/:id
router.get('/:id', getBannerByIdController);

export default router;