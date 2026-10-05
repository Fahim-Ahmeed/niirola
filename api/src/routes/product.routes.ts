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
  getProductSuggestionsController,
  reactivateProductController,
  updateProductMerchandisingController,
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
  updateProductMerchandisingValidator,
  getRelatedProductsQueryValidator,
  getProductSuggestionsQueryValidator,
} from '../validators/product.validators';

const router = Router();

/*
 * ============================================================
 * PUBLIC PRODUCT ROUTES
 * ============================================================
 */

// GET PRODUCTS
router.get(
  '/',
  validate(getProductsQueryValidator, 'query'),
  getProductsController,
);

// GET FEATURED PRODUCTS
router.get(
  '/featured',
  validate(getProductsQueryValidator, 'query'),
  getFeaturedProductsController,
);

// GET PRODUCT BY SLUG
router.get(
  '/slug/:slug',
  getProductBySlugController,
);

// GET RELATED PRODUCTS
router.get(
  '/:id/related',
  validate(
    getRelatedProductsQueryValidator,
    'query',
  ),
  getRelatedProductsController,
);

/*
 * ============================================================
 * ADMIN PRODUCT ROUTES
 * ============================================================
 */

// GET ADMIN PRODUCTS
router.get(
  '/admin',
  adminAuthMiddleware,
  validate(
    getAdminProductsQueryValidator,
    'query',
  ),
  getAdminProductsController,
);

// CREATE COMPLETE PRODUCT
router.post(
  '/',
  adminAuthMiddleware,
  validate(createProductValidator),
  createProductController,
);

// CREATE PRODUCT DRAFT
router.post(
  '/drafts',
  adminAuthMiddleware,
  validate(createProductDraftValidator),
  createProductDraftController,
);

// UPDATE PRODUCT DRAFT
router.patch(
  '/:id/draft',
  adminAuthMiddleware,
  validate(updateProductDraftValidator),
  updateProductDraftController,
);

// PUBLISH PRODUCT
router.post(
  '/:id/publish',
  adminAuthMiddleware,
  publishProductController,
);

// UPDATE PRODUCT MERCHANDISING
router.patch(
  '/:id/merchandising',
  adminAuthMiddleware,
  validate(updateProductMerchandisingValidator),
  updateProductMerchandisingController,
);

// UPDATE PRODUCT
router.patch(
  '/:id',
  adminAuthMiddleware,
  validate(updateProductValidator),
  updateProductController,
);

// DELETE / DEACTIVATE PRODUCT
router.delete(
  '/:id',
  adminAuthMiddleware,
  deleteProductController,
);

// DELETE PRODUCT DRAFT
router.delete(
  '/:id/draft',
  adminAuthMiddleware,
  deleteProductDraftController,
);

// REACTIVATE PRODUCT
router.post(
  '/:id/reactivate',
  adminAuthMiddleware,
  reactivateProductController,
);
// GET PRODUCT SEARCH SUGGESTIONS
router.get(
  '/suggestions',
  validate(
    getProductSuggestionsQueryValidator,
    'query',
  ),
  getProductSuggestionsController,
);
/*
 * ============================================================
 * PUBLIC PRODUCT DETAIL
 * ============================================================
 */

// GET PRODUCT BY ID
router.get(
  '/:id',
  getProductByIdController,
);

export default router;