import { randomUUID } from 'crypto';
import { Response } from 'express';

import {
  addToWishlistForOwner,
  clearWishlistForOwner,
  getWishlistForOwner,
  mergeGuestWishlistIntoUserWishlist,
  removeFromWishlistForOwner,
} from '../services/wishlist.service';

import { AuthenticatedRequest } from '../middlewares/auth.middleware';

const GUEST_WISHLIST_COOKIE = 'guestWishlistId';

const guestWishlistCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? ('none' as const) : ('lax' as const),
  path: '/',
  maxAge: 30 * 24 * 60 * 60 * 1000,
};

const resolveWishlistOwner = (req: AuthenticatedRequest, res: Response) => {
  if (req.user?.userId) {
    return {
      type: 'USER' as const,
      userId: req.user.userId,
    };
  }

  let guestId = req.cookies?.[GUEST_WISHLIST_COOKIE];

  if (!guestId) {
    guestId = randomUUID();

    res.cookie(GUEST_WISHLIST_COOKIE, guestId, guestWishlistCookieOptions);
  }

  return {
    type: 'GUEST' as const,
    guestId,
  };
};

export const addToWishlistController = async (req: AuthenticatedRequest, res: Response) => {
  const owner = resolveWishlistOwner(req, res);

  const wishlist = await addToWishlistForOwner(owner, req.body);

  res.status(200).json({
    success: true,
    message: 'Product added to wishlist successfully',
    data: wishlist,
  });
};

export const getWishlistController = async (req: AuthenticatedRequest, res: Response) => {
  const owner = resolveWishlistOwner(req, res);

  const wishlist = await getWishlistForOwner(owner);

  res.status(200).json({
    success: true,
    data: wishlist,
  });
};

export const removeFromWishlistController = async (req: AuthenticatedRequest, res: Response) => {
  const owner = resolveWishlistOwner(req, res);

  const variantId = req.params.variantId;

  if (typeof variantId !== 'string') {
    throw new Error('INVALID_VARIANT_ID');
  }

  const wishlist = await removeFromWishlistForOwner(owner, variantId);

  res.status(200).json({
    success: true,
    message: 'Product removed from wishlist successfully',
    data: wishlist,
  });
};

export const clearWishlistController = async (req: AuthenticatedRequest, res: Response) => {
  const owner = resolveWishlistOwner(req, res);

  const wishlist = await clearWishlistForOwner(owner);

  res.status(200).json({
    success: true,
    message: 'Wishlist cleared successfully',
    data: wishlist,
  });
};

export const mergeGuestWishlistController = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.userId;

  if (!userId) {
    res.status(401).json({
      success: false,
      message: 'Authentication required',
    });

    return;
  }

  const guestId = req.cookies?.[GUEST_WISHLIST_COOKIE];

  if (!guestId) {
    const wishlist = await getWishlistForOwner({
      type: 'USER',
      userId,
    });

    res.status(200).json({
      success: true,
      message: 'No guest wishlist to merge',
      data: wishlist,
    });

    return;
  }

  const wishlist = await mergeGuestWishlistIntoUserWishlist(userId, guestId);

  res.clearCookie(GUEST_WISHLIST_COOKIE, guestWishlistCookieOptions);

  res.status(200).json({
    success: true,
    message: 'Guest wishlist merged successfully',
    data: wishlist,
  });
};
