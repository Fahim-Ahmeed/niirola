import { Router } from 'express';

import {
  createProductController,
  getProductsController,
  getProductByIdController,
  getProductBySlugController,
  updateProductController,
  deleteProductController,
  getAdminProductsController,
  reactivateProductController,
} from '../controllers/product.controller';

import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';
import { validate } from '../middlewares/validate.middleware';

import { createProductValidator, updateProductValidator } from '../validators/product.validators';

const router = Router();

/*
 * ============================================================
 * PUBLIC PRODUCT ROUTES
 * ============================================================
 */

/*
 * GET /products
 *
 * Optional:
 * ?category=category-slug
 */
router.get('/', getProductsController);

router.get('/slug/:slug', getProductBySlugController);

router.get('/admin', authMiddleware, adminMiddleware, getAdminProductsController);

router.post(
  '/',
  authMiddleware,
  adminMiddleware,
  validate(createProductValidator),
  createProductController,
);

router.patch(
  '/:id',
  authMiddleware,
  adminMiddleware,
  validate(updateProductValidator),
  updateProductController,
);

router.delete('/:id', authMiddleware, adminMiddleware, deleteProductController);

router.post('/:id/reactivate', authMiddleware, adminMiddleware, reactivateProductController);

router.get('/:id', getProductByIdController);
router.post('/:id/reactivate', authMiddleware, adminMiddleware, reactivateProductController);

export default router;
