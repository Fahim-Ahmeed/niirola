import { Request, Response } from 'express';
import {
  addToCart,
  getCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from '../services/cart.service';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

type CartItemParams = {
  variantId: string;
};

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

  const cart = await getCart(userId);

  res.status(200).json({
    success: true,
    data: cart,
  });
};

export const updateCartItemController = async (
  req: AuthenticatedRequest & Request<CartItemParams>,
  res: Response,
) => {
  const userId = req.user!.userId;

  const cart = await updateCartItem(userId, req.params.variantId, req.body);

  res.status(200).json({
    success: true,
    message: 'Cart item updated successfully',
    data: cart,
  });
};

export const removeCartItemController = async (
  req: AuthenticatedRequest & Request<CartItemParams>,
  res: Response,
) => {
  const userId = req.user!.userId;

  const cart = await removeCartItem(userId, req.params.variantId);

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
