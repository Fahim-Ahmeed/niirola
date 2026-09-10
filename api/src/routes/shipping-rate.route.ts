import { Router } from 'express';

import {
  calculateShippingRateController,
  createShippingRateController,
  deleteShippingRateController,
  findMatchingShippingRateController,
  getAllShippingRatesController,
  getAvailableShippingRatesController,
  getShippingRateByIdController,
  toggleShippingRateStatusController,
  updateShippingRateController,
} from '../controllers/shipping-rate.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';
import { asyncHandler } from '../middlewares/async-handler';

const router = Router();

/**
 * All Shipping Rate routes are admin protected.
 */
router.use(adminAuthMiddleware);

/**
 * =========================================================
 * Operational / Calculation Routes
 * =========================================================
 */

/**
 * Calculate courier shipping cost
 */
router.post('/calculate', asyncHandler(calculateShippingRateController));

/**
 * Find matching rate for a specific courier
 */
router.get('/matching', asyncHandler(findMatchingShippingRateController));

/**
 * Get available rates for courier selection
 */
router.get('/available', asyncHandler(getAvailableShippingRatesController));

/**
 * =========================================================
 * Collection Routes
 * =========================================================
 */

/**
 * Create Shipping Rate
 */
router.post('/', asyncHandler(createShippingRateController));

/**
 * Get all Shipping Rates
 */
router.get('/', asyncHandler(getAllShippingRatesController));

/**
 * =========================================================
 * Resource Routes
 * =========================================================
 */

/**
 * Toggle Shipping Rate status
 *
 * Must be declared before /:id
 */
router.patch('/:id/status', asyncHandler(toggleShippingRateStatusController));

/**
 * Get Shipping Rate by ID
 */
router.get('/:id', asyncHandler(getShippingRateByIdController));

/**
 * Update Shipping Rate
 */
router.patch('/:id', asyncHandler(updateShippingRateController));

/**
 * Delete Shipping Rate
 */
router.delete('/:id', asyncHandler(deleteShippingRateController));

export default router;
