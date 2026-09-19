import { Response } from 'express';

import { AuthenticatedRequest } from '../middlewares/auth.middleware';

import { checkout, previewCheckout } from '../services/checkout.service';

/*
 * ============================================================
 * CHECKOUT PREVIEW
 * ============================================================
 *
 * Calculates the authoritative checkout quote without:
 *
 * - creating an Order
 * - mutating stock
 * - clearing the cart
 * - initiating payment
 *
 * The same calculation engine used by actual checkout is used
 * here, so frontend preview values remain consistent with the
 * final order calculation.
 * ============================================================
 */

export const checkoutPreviewController = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.userId;

  const quote = await previewCheckout(userId, req.body);

  res.status(200).json({
    success: true,
    message: 'Checkout preview calculated successfully',
    data: quote,
  });
};

/*
 * ============================================================
 * CREATE CHECKOUT / ORDER
 * ============================================================
 */

export const checkoutController = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.userId;

  const order = await checkout(userId, req.body);

  res.status(201).json({
    success: true,
    message: 'Checkout completed successfully',
    data: order,
  });
};
