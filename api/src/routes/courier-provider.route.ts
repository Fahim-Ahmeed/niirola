import { Router } from 'express';

import {
  createCourierProviderController,
  deleteCourierProviderController,
  getActiveCourierProvidersController,
  getAllCourierProvidersController,
  getCourierProviderByIdController,
  getCourierProviderCredentialsController,
  toggleCourierProviderStatusController,
  updateCourierProviderController,
  updateCourierProviderCredentialsController,
} from '../controllers/courier-provider.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';
import { asyncHandler } from '../middlewares/async-handler';

const router = Router();

/**
 * All Courier Provider routes are admin protected.
 */
router.use(adminAuthMiddleware);

/**
 * =========================================================
 * Collection / Special Routes
 * =========================================================
 */

/**
 * Get active courier providers
 *
 * IMPORTANT:
 * Must be declared before /:id.
 */
router.get('/active', asyncHandler(getActiveCourierProvidersController));

/**
 * Create Courier Provider
 */
router.post('/', asyncHandler(createCourierProviderController));

/**
 * Get all Courier Providers
 */
router.get('/', asyncHandler(getAllCourierProvidersController));

/**
 * =========================================================
 * Resource-specific Routes
 * =========================================================
 */

/**
 * Update Courier Provider credentials
 *
 * Must be declared before /:id.
 */
router.patch('/:id/credentials', asyncHandler(updateCourierProviderCredentialsController));

/**
 * Get Courier Provider credentials
 *
 * Sensitive endpoint.
 */
router.get('/:id/credentials', asyncHandler(getCourierProviderCredentialsController));

/**
 * Toggle Courier Provider status
 *
 * Must be declared before /:id.
 */
router.patch('/:id/status', asyncHandler(toggleCourierProviderStatusController));

/**
 * Get Courier Provider by ID
 */
router.get('/:id', asyncHandler(getCourierProviderByIdController));

/**
 * Update Courier Provider
 */
router.patch('/:id', asyncHandler(updateCourierProviderController));

/**
 * Delete Courier Provider
 */
router.delete('/:id', asyncHandler(deleteCourierProviderController));

export default router;
