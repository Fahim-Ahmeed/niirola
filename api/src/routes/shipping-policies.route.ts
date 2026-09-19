import { Router } from 'express';

import {
  createShippingPolicyController,
  getAllShippingPoliciesController,
  getShippingPolicyByIdController,
  updateShippingPolicyController,
  updateShippingPolicyStatusController,
} from '../controllers/shipping-policy.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';

const router = Router();

router.use(adminAuthMiddleware);

/**
 * Shipping Policies
 *
 * GET  /shipping-policies
 * POST /shipping-policies
 */
router.get('/', getAllShippingPoliciesController);
router.post('/', createShippingPolicyController);

/**
 * Shipping Policy Resource
 *
 * GET   /shipping-policies/:policyId
 * PATCH /shipping-policies/:policyId
 */
router.get('/:policyId', getShippingPolicyByIdController);
router.patch('/:policyId', updateShippingPolicyController);

/**
 * Shipping Policy Status
 *
 * PATCH /shipping-policies/:policyId/status
 */
router.patch('/:policyId/status', updateShippingPolicyStatusController);

export default router;
