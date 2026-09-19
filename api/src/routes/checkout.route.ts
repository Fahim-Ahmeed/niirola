import { Router } from 'express';

import { checkoutController, checkoutPreviewController } from '../controllers/checkout.controller';

import { authMiddleware } from '../middlewares/auth.middleware';

import { validate } from '../middlewares/validate.middleware';

import { checkoutValidator } from '../validators/checkout.validators';

const router = Router();

/*
 * ============================================================
 * CHECKOUT PREVIEW
 * ============================================================
 *
 * Calculates:
 *
 * - subtotal
 * - discount
 * - shipping zone
 * - delivery charge
 * - free delivery eligibility
 * - total amount
 * - COD advance
 * - remaining COD amount
 *
 * No Order is created.
 * No stock is mutated.
 * No cart is cleared.
 * No payment is initiated.
 *
 * Authentication is required.
 *
 * Preview uses the exact same payload contract as actual
 * checkout because both operations use the same calculation
 * engine.
 * ============================================================
 */

router.post('/preview', authMiddleware, validate(checkoutValidator), checkoutPreviewController);

/*
 * ============================================================
 * CREATE CHECKOUT / ORDER
 * ============================================================
 *
 * Creates the actual Order.
 *
 * Authentication is required.
 *
 * All financial and shipping values remain server-authoritative.
 * ============================================================
 */

router.post('/', authMiddleware, validate(checkoutValidator), checkoutController);

export default router;
