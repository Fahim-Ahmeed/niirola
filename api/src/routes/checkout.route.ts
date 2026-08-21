import { Router } from 'express';

import { checkoutController } from '../controllers/checkout.controller';

import { authMiddleware } from '../middlewares/auth.middleware';

import { validate } from '../middlewares/validate.middleware';

import { checkoutValidator } from '../validators/checkout.validators';

const router = Router();

// Create order from current user's cart
router.post('/', authMiddleware, validate(checkoutValidator), checkoutController);

export default router;
