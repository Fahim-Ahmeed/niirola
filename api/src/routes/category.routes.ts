import { Router } from 'express';

import {
  activateCategoryController,
  createCategoryController,
  deactivateCategoryController,
  getAdminCategoriesController,
  getAdminCategoryByIdController,
  getCategoriesController,
  getCategoryByIdController,
  getCategoryBySlugController,
  reorderCategoriesController,
  updateCategoryController,
} from '../controllers/category.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';
import { validate } from '../middlewares/validate.middleware';

import {
  createCategoryValidator,
  reorderCategoryValidator,
  updateCategoryValidator,
} from '../validators/category.validators';

const router = Router();

/*
 * ============================================================
 * PUBLIC ROUTES
 * ============================================================
 */

/*
 * GET ACTIVE CATEGORIES
 *
 * GET /categories
 */
router.get('/', getCategoriesController);

/*
 * GET ACTIVE CATEGORY BY SLUG
 *
 * GET /categories/slug/:slug
 *
 * Must be before /:id.
 */
router.get(
  '/slug/:slug',
  getCategoryBySlugController,
);

/*
 * ============================================================
 * ADMIN ROUTES
 * ============================================================
 */

/*
 * GET ADMIN CATEGORIES
 *
 * GET /categories/admin
 */
router.get(
  '/admin',
  adminAuthMiddleware,
  getAdminCategoriesController,
);

/*
 * GET ADMIN CATEGORY BY ID
 *
 * GET /categories/admin/:id
 *
 * Must be before /:id.
 */
router.get(
  '/admin/:id',
  adminAuthMiddleware,
  getAdminCategoryByIdController,
);

/*
 * CREATE CATEGORY
 *
 * POST /categories
 */
router.post(
  '/',
  adminAuthMiddleware,
  validate(createCategoryValidator),
  createCategoryController,
);

/*
 * REORDER CATEGORIES
 *
 * PATCH /categories/reorder
 *
 * Must be before /:id.
 */
router.patch(
  '/reorder',
  adminAuthMiddleware,
  validate(reorderCategoryValidator),
  reorderCategoriesController,
);

/*
 * UPDATE CATEGORY
 *
 * PATCH /categories/:id
 */
router.patch(
  '/:id',
  adminAuthMiddleware,
  validate(updateCategoryValidator),
  updateCategoryController,
);

/*
 * ACTIVATE CATEGORY
 *
 * PATCH /categories/:id/activate
 */
router.patch(
  '/:id/activate',
  adminAuthMiddleware,
  activateCategoryController,
);

/*
 * DEACTIVATE CATEGORY
 *
 * PATCH /categories/:id/deactivate
 */
router.patch(
  '/:id/deactivate',
  adminAuthMiddleware,
  deactivateCategoryController,
);

/*
 * ============================================================
 * PUBLIC CATEGORY BY ID
 * ============================================================
 *
 * GET /categories/:id
 *
 * Must remain after all specific routes.
 */
router.get(
  '/:id',
  getCategoryByIdController,
);

export default router;