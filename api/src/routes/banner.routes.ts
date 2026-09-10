import { Router } from 'express';

import {
  createBannerController,
  getBannersController,
  getBannerByIdController,
  getAdminBannersController,
  getAdminBannerByIdController,
  updateBannerController,
  deactivateBannerController,
  activateBannerController,
  deleteBannerController,
} from '../controllers/banner.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';

import { validate } from '../middlewares/validate.middleware';

import { createBannerValidator, updateBannerValidator } from '../validators/banner.validators';

const router = Router();

/* =========================================================
   PUBLIC
   ========================================================= */

// GET /banners
router.get('/', getBannersController);

/* =========================================================
   ADMIN
   ========================================================= */

// GET /banners/admin
router.get('/admin', adminAuthMiddleware, getAdminBannersController);

// GET /banners/admin/:id
router.get('/admin/:id', adminAuthMiddleware, getAdminBannerByIdController);

// POST /banners
router.post('/', adminAuthMiddleware, validate(createBannerValidator), createBannerController);

// PATCH /banners/:id
router.patch('/:id', adminAuthMiddleware, validate(updateBannerValidator), updateBannerController);

// PATCH /banners/:id/deactivate
router.patch('/:id/deactivate', adminAuthMiddleware, deactivateBannerController);

// PATCH /banners/:id/activate
router.patch('/:id/activate', adminAuthMiddleware, activateBannerController);

// DELETE /banners/:id
router.delete('/:id', adminAuthMiddleware, deleteBannerController);

/* =========================================================
   PUBLIC - SINGLE BANNER
   ========================================================= */

// GET /banners/:id
router.get('/:id', getBannerByIdController);

export default router;
