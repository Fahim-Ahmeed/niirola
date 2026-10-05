import { Router } from 'express';

import {
  createBrandController,
  getBrandsController,
  getBrandByIdController,
  getBrandBySlugController,
  getAdminBrandsController,
  getAdminBrandByIdController,
  updateBrandController,
  deactivateBrandController,
  activateBrandController,
  reorderBrandsController,
} from '../controllers/brand.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';

import { validate } from '../middlewares/validate.middleware';

import {
  createBrandValidator,
  updateBrandValidator,
  reorderBrandValidator,
} from '../validators/brand.validators';

const router = Router();

/* =========================================================
   PUBLIC
   ========================================================= */

// GET /brands
router.get('/', getBrandsController);

// GET /brands/slug/:slug
router.get('/slug/:slug', getBrandBySlugController);

/* =========================================================
   ADMIN
   ========================================================= */

// GET /brands/admin
router.get('/admin', adminAuthMiddleware, getAdminBrandsController);

// GET /brands/admin/:id
router.get('/admin/:id', adminAuthMiddleware, getAdminBrandByIdController);

// PATCH /brands/reorder
router.patch(
  '/reorder',
  adminAuthMiddleware,
  validate(reorderBrandValidator),
  reorderBrandsController,
);

// POST /brands
router.post(
  '/',
  adminAuthMiddleware,
  validate(createBrandValidator),
  createBrandController,
);

// PATCH /brands/:id
router.patch(
  '/:id',
  adminAuthMiddleware,
  validate(updateBrandValidator),
  updateBrandController,
);

// PATCH /brands/:id/deactivate
router.patch(
  '/:id/deactivate',
  adminAuthMiddleware,
  deactivateBrandController,
);

// PATCH /brands/:id/activate
router.patch(
  '/:id/activate',
  adminAuthMiddleware,
  activateBrandController,
);

/* =========================================================
   PUBLIC - SINGLE BRAND
   ========================================================= */

// GET /brands/:id
router.get('/:id', getBrandByIdController);

export default router;