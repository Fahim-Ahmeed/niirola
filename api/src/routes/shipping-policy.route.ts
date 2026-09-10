import { Router } from 'express';

import {
  getShippingPolicy,
  updateShippingPolicyController,
} from '../controllers/shipping-policy.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';

const router = Router();

/* -------------------------------------------------------------------------- */
/*                              Public                                        */
/* -------------------------------------------------------------------------- */

router.get('/', getShippingPolicy);

/* -------------------------------------------------------------------------- */
/*                                Admin                                       */
/* -------------------------------------------------------------------------- */

router.patch('/', adminAuthMiddleware, updateShippingPolicyController);

export default router;
