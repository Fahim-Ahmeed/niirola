import { Router } from 'express';

import {
  createProductVariantController,
  getProductVariantsController,
  getAdminProductVariantsController,
  getProductVariantByIdController,
  updateProductVariantController,
  deleteProductVariantController,
  reactivateProductVariantController,
} from '../controllers/product-variant.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';
import { validate } from '../middlewares/validate.middleware';

import {
  createProductVariantValidator,
  updateProductVariantValidator,
} from '../validators/product-variant.validators';

const router = Router();

/*
 * ============================================================
 * ADMIN SPECIFIC ROUTES
 * ============================================================
 */

// GET /product-variants/admin
router.get('/admin', adminAuthMiddleware, getAdminProductVariantsController);

// POST /product-variants
router.post(
  '/',
  adminAuthMiddleware,
  validate(createProductVariantValidator),
  createProductVariantController,
);

// POST /product-variants/:id/reactivate
router.post('/:id/reactivate', adminAuthMiddleware, reactivateProductVariantController);

// PATCH /product-variants/:id
router.patch(
  '/:id',
  adminAuthMiddleware,
  validate(updateProductVariantValidator),
  updateProductVariantController,
);

// DELETE /product-variants/:id
router.delete('/:id', adminAuthMiddleware, deleteProductVariantController);

/*
 * ============================================================
 * PUBLIC ROUTES
 * ============================================================
 */

// GET /product-variants
router.get('/', getProductVariantsController);

// GET /product-variants/:id
router.get('/:id', getProductVariantByIdController);

export default router;
