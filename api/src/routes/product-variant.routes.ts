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

import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';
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

router.get('/admin', authMiddleware, adminMiddleware, getAdminProductVariantsController);

router.post(
  '/',
  authMiddleware,
  adminMiddleware,
  validate(createProductVariantValidator),
  createProductVariantController,
);

router.post('/:id/reactivate', authMiddleware, adminMiddleware, reactivateProductVariantController);

router.patch(
  '/:id',
  authMiddleware,
  adminMiddleware,
  validate(updateProductVariantValidator),
  updateProductVariantController,
);

router.delete('/:id', authMiddleware, adminMiddleware, deleteProductVariantController);

/*
 * ============================================================
 * PUBLIC ROUTES
 * ============================================================
 */

router.get('/', getProductVariantsController);

router.get('/:id', getProductVariantByIdController);

export default router;
