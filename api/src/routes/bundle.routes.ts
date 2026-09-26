import { Router } from 'express';

import {
  createBundleController,
  getAllBundlesController,
  getCustomerBundlesController,
  getBundleByIdController,
  getCustomerBundleBySlugController,
  updateBundleController,
  publishBundleController,
  deactivateBundleController,
  reactivateBundleController,
  deleteBundleController,
  getBundleAvailabilityController,
} from '../controllers/bundle.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';
import { validate } from '../middlewares/validate.middleware';

import {
  createBundleValidator,
  updateBundleValidator,
  bundleIdValidator,
} from '../validators/bundle.validators';

const router = Router();

/*
 * ============================================================
 * PUBLIC BUNDLE ROUTES
 * ============================================================
 */

/*
 * GET CUSTOMER BUNDLES
 *
 * Returns only customer-visible bundles.
 */
router.get(
  '/',
  getCustomerBundlesController,
);

/*
 * ============================================================
 * ADMIN BUNDLE ROUTES
 * ============================================================
 */

/*
 * ADMIN - GET ALL BUNDLES
 *
 * Admin can see:
 * - active
 * - inactive
 * - draft
 *
 * Supports:
 * ?page=1
 * ?limit=20
 * ?status=active
 * ?status=inactive
 * ?status=draft
 * ?search=...
 *
 * IMPORTANT:
 * This route must come before /:id.
 */
router.get(
  '/admin',
  adminAuthMiddleware,
  getAllBundlesController,
);

/*
 * ============================================================
 * PUBLIC BUNDLE DETAIL ROUTES
 * ============================================================
 */

/*
 * GET CUSTOMER BUNDLE BY SLUG
 *
 * Must come before /:id.
 */
router.get(
  '/slug/:slug',
  getCustomerBundleBySlugController,
);

/*
 * ============================================================
 * ADMIN BUNDLE DETAIL ROUTE
 * ============================================================
 *
 * IMPORTANT:
 * Admin needs to access draft/inactive bundles as well.
 *
 * Therefore this MUST use getBundleByIdController,
 * NOT getCustomerBundleByIdController.
 */
router.get(
  '/:id',
  adminAuthMiddleware,
  validate(bundleIdValidator, 'params'),
  getBundleByIdController,
);

/*
 * ============================================================
 * BUNDLE AVAILABILITY
 * ============================================================
 */

router.get(
  '/:id/availability',
  adminAuthMiddleware,
  validate(bundleIdValidator, 'params'),
  getBundleAvailabilityController,
);

/*
 * ============================================================
 * ADMIN BUNDLE WRITE ROUTES
 * ============================================================
 */

/*
 * ADMIN - CREATE BUNDLE
 */
router.post(
  '/',
  adminAuthMiddleware,
  validate(createBundleValidator),
  createBundleController,
);

/*
 * ADMIN - UPDATE BUNDLE
 */
router.patch(
  '/:id',
  adminAuthMiddleware,
  validate(updateBundleValidator),
  updateBundleController,
);

/*
 * ADMIN - PUBLISH BUNDLE
 */
router.post(
  '/:id/publish',
  adminAuthMiddleware,
  validate(bundleIdValidator, 'params'),
  publishBundleController,
);

/*
 * ADMIN - DEACTIVATE BUNDLE
 */
router.post(
  '/:id/deactivate',
  adminAuthMiddleware,
  validate(bundleIdValidator, 'params'),
  deactivateBundleController,
);

/*
 * ADMIN - REACTIVATE BUNDLE
 */
router.post(
  '/:id/reactivate',
  adminAuthMiddleware,
  validate(bundleIdValidator, 'params'),
  reactivateBundleController,
);

/*
 * ADMIN - DELETE BUNDLE
 *
 * Only draft bundles can be permanently deleted.
 */
router.delete(
  '/:id',
  adminAuthMiddleware,
  validate(bundleIdValidator, 'params'),
  deleteBundleController,
);

export default router;