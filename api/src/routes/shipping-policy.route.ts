import { Router } from 'express';

import { getShippingPolicy } from '../controllers/shipping-policy.controller';

const router = Router();

/**
 * Public
 * Returns the single active shipping policy.
 */
router.get('/', getShippingPolicy);

export default router;
