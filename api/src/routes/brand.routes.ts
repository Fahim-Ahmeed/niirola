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
} from '../controllers/brand.controller';

import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';
import { validate } from '../middlewares/validate.middleware';

import { createBrandValidator, updateBrandValidator } from '../validators/brand.validators';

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
router.get('/admin', authMiddleware, adminMiddleware, getAdminBrandsController);

// GET /brands/admin/:id
router.get('/admin/:id', authMiddleware, adminMiddleware, getAdminBrandByIdController);

// POST /brands
router.post(
  '/',
  authMiddleware,
  adminMiddleware,
  validate(createBrandValidator),
  createBrandController,
);

// PATCH /brands/:id
router.patch(
  '/:id',
  authMiddleware,
  adminMiddleware,
  validate(updateBrandValidator),
  updateBrandController,
);

// PATCH /brands/:id/deactivate
router.patch('/:id/deactivate', authMiddleware, adminMiddleware, deactivateBrandController);

// PATCH /brands/:id/activate
router.patch('/:id/activate', authMiddleware, adminMiddleware, activateBrandController);

/* =========================================================
   PUBLIC - SINGLE BRAND
   ========================================================= */

// GET /brands/:id
router.get('/:id', getBrandByIdController);

export default router;
