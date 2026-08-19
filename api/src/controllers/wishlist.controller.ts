import { Response } from 'express';
import {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
  clearWishlist,
} from '../services/wishlist.service';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

export const addToWishlistController = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.userId;

  const wishlist = await addToWishlist(userId, req.body);

  res.status(200).json({
    success: true,
    message: 'Product added to wishlist successfully',
    data: wishlist,
  });
};

export const getWishlistController = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.userId;

  const wishlist = await getWishlist(userId);

  res.status(200).json({
    success: true,
    data: wishlist,
  });
};
export const removeFromWishlistController = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.userId;

  const productId = req.params.productId;

  if (typeof productId !== 'string') {
    throw new Error('INVALID_PRODUCT_ID');
  }

  const wishlist = await removeFromWishlist(userId, productId);

  res.status(200).json({
    success: true,
    message: 'Product removed from wishlist successfully',
    data: wishlist,
  });
};

export const clearWishlistController = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.userId;

  const wishlist = await clearWishlist(userId);

  res.status(200).json({
    success: true,
    message: 'Wishlist cleared successfully',
    data: wishlist,
  });
};
