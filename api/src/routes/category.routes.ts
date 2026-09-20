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
  updateCategoryController,
} from '../controllers/category.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';
import { validate } from '../middlewares/validate.middleware';

import {
  createCategoryValidator,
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
 */
router.get('/', getCategoriesController);

/*
 * GET ACTIVE CATEGORY BY SLUG
 *
 * Must be defined before /:id.
 */
router.get('/slug/:slug', getCategoryBySlugController);

/*
 * ============================================================
 * ADMIN ROUTES
 * ============================================================
 */

/*
 * GET ADMIN CATEGORIES
 *
 * Supports:
 * - pagination
 * - search
 * - status
 * - product statistics
 */
router.get('/admin', adminAuthMiddleware, getAdminCategoriesController);

/*
 * GET ADMIN CATEGORY BY ID
 *
 * Must be defined before /:id.
 * Allows both active and inactive categories.
 */
router.get('/admin/:id', adminAuthMiddleware, getAdminCategoryByIdController);

/*
 * CREATE CATEGORY
 */
router.post('/', adminAuthMiddleware, validate(createCategoryValidator), createCategoryController);

/*
 * UPDATE CATEGORY
 */
router.patch(
  '/:id',
  adminAuthMiddleware,
  validate(updateCategoryValidator),
  updateCategoryController,
);

/*
 * ACTIVATE CATEGORY
 */
router.patch('/:id/activate', adminAuthMiddleware, activateCategoryController);

/*
 * DEACTIVATE CATEGORY
 *
 * Service layer prevents deactivation
 * when active products exist.
 */
router.patch('/:id/deactivate', adminAuthMiddleware, deactivateCategoryController);

/*
 * ============================================================
 * PUBLIC CATEGORY BY ID
 * ============================================================
 *
 * Must remain after /admin/:id and
 * other specific routes.
 */
router.get('/:id', getCategoryByIdController);

export default router;
