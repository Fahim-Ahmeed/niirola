import { Router } from 'express';

import {
  getEligibleCouriersController,
  selectCourierController,
} from '../controllers/courier-selection.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';
import { asyncHandler } from '../middlewares/async-handler';

const router = Router();

/**
 * All courier selection routes are admin protected.
 */
router.use(adminAuthMiddleware);

/**
 * Select the best eligible courier.
 *
 * POST /courier-selection
 */
router.post('/', asyncHandler(selectCourierController));

/**
 * Get all eligible courier providers.
 *
 * GET /courier-selection/eligible
 */
router.get('/eligible', asyncHandler(getEligibleCouriersController));

export default router;
