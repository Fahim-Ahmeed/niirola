import { Response } from 'express';

import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { checkout } from '../services/checkout.service';

export const checkoutController = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.userId;

  const order = await checkout(userId, req.body);

  res.status(201).json({
    success: true,
    message: 'Checkout completed successfully',
    data: order,
  });
};
