import { Router } from 'express';

import {
  createProductController,
  createProductDraftController,
  getProductsController,
  getFeaturedProductsController,
  getProductByIdController,
  getProductBySlugController,
  getRelatedProductsController,
  updateProductController,
  updateProductDraftController,
  publishProductController,
  deleteProductController,
  deleteProductDraftController,
  getAdminProductsController,
  reactivateProductController,
} from '../controllers/product.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';
import { validate } from '../middlewares/validate.middleware';

import {
  createProductValidator,
  updateProductValidator,
  createProductDraftValidator,
  updateProductDraftValidator,
  getAdminProductsQueryValidator,
  getProductsQueryValidator,
  getRelatedProductsQueryValidator,
} from '../validators/product.validators';

const router = Router();

/*
 * ============================================================
 * PUBLIC PRODUCT ROUTES
 * ============================================================
 */

router.get(
  '/',
  validate(getProductsQueryValidator, 'query'),
  getProductsController,
);

router.get(
  '/featured',
  validate(getProductsQueryValidator, 'query'),
  getFeaturedProductsController,
);

router.get(
  '/slug/:slug',
  getProductBySlugController,
);

router.get(
  '/:id/related',
  validate(
    getRelatedProductsQueryValidator,
    'query',
  ),
  getRelatedProductsController,
);

router.get(
  '/:id',
  getProductByIdController,
);
/*
 * ============================================================
 * ADMIN PRODUCT ROUTES
 * ============================================================
 */

/*
 * ADMIN - GET PRODUCTS
 *
 * ?status=active
 * ?status=inactive
 * ?status=draft
 * ?status=all
 */
router.get(
  '/admin',
  adminAuthMiddleware,
  validate(getAdminProductsQueryValidator, 'query'),
  getAdminProductsController,
);
/*
 * ADMIN - CREATE COMPLETE PRODUCT
 *
 * Creates Product + initial Variants.
 */
router.post('/', adminAuthMiddleware, validate(createProductValidator), createProductController);

/*
 * ADMIN - CREATE PRODUCT DRAFT
 *
 * Creates Product only.
 *
 * Variants are managed separately.
 */
router.post(
  '/drafts',
  adminAuthMiddleware,
  validate(createProductDraftValidator),
  createProductDraftController,
);

/*
 * ADMIN - UPDATE PRODUCT DRAFT
 *
 * Only draft products can be updated through this endpoint.
 */
router.patch(
  '/:id/draft',
  adminAuthMiddleware,
  validate(updateProductDraftValidator),
  updateProductDraftController,
);

/*
 * ADMIN - PUBLISH PRODUCT
 *
 * DRAFT -> ACTIVE
 *
 * No body required.
 */
router.post('/:id/publish', adminAuthMiddleware, publishProductController);

/*
 * ADMIN - UPDATE PRODUCT
 *
 * Product information only.
 *
 * Status is NOT changed here.
 * Variants are managed separately.
 */
router.patch(
  '/:id',
  adminAuthMiddleware,
  validate(updateProductValidator),
  updateProductController,
);

/*
 * ADMIN - DELETE / DEACTIVATE PRODUCT
 *
 * ACTIVE -> INACTIVE
 */
router.delete('/:id', adminAuthMiddleware, deleteProductController);

/*
 * ADMIN - DELETE PRODUCT DRAFT
 *
 * DRAFT -> PERMANENT DELETE
 */
router.delete('/:id/draft', adminAuthMiddleware, deleteProductDraftController);

/*
 * ADMIN - REACTIVATE PRODUCT
 *
 * INACTIVE -> ACTIVE
 */
router.post('/:id/reactivate', adminAuthMiddleware, reactivateProductController);

/*
 * ============================================================
 * PUBLIC PRODUCT DETAIL
 * ============================================================
 */

router.get(
  '/featured',
  validate(getProductsQueryValidator, 'query'),
  getFeaturedProductsController,
);

router.get('/slug/:slug', getProductBySlugController);

router.get('/:id', getProductByIdController);

export default router;
