import { Response } from 'express';

import {
  addToCart,
  getMyCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from '../services/cart.service';

import { AuthenticatedRequest } from '../middlewares/auth.middleware';

export const addToCartController = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.userId;

  const cart = await addToCart(userId, req.body);

  res.status(200).json({
    success: true,
    message: 'Item added to cart successfully',
    data: cart,
  });
};

export const getCartController = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.userId;

  const cart = await getMyCart(userId);

  res.status(200).json({
    success: true,
    data: cart,
  });
};

export const updateCartItemController = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.userId;

  const cart = await updateCartItem(
    userId,
    {
      type: req.body.type,
      variantId: req.body.variantId,
      bundleId: req.body.bundleId,
    },
    {
      quantity: req.body.quantity,
    },
  );

  res.status(200).json({
    success: true,
    message: 'Cart item updated successfully',
    data: cart,
  });
};

export const removeCartItemController = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.userId;

  const cart = await removeCartItem(userId, {
    type: req.body.type,
    variantId: req.body.variantId,
    bundleId: req.body.bundleId,
  });

  res.status(200).json({
    success: true,
    message: 'Item removed from cart successfully',
    data: cart,
  });
};

export const clearCartController = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.userId;

  const cart = await clearCart(userId);

  res.status(200).json({
    success: true,
    message: 'Cart cleared successfully',
    data: cart,
  });
};
