import { randomUUID } from 'crypto';
import { Response } from 'express';

import {
  addToCartForOwner,
  getCartForOwner,
  updateCartItemForOwner,
  removeCartItemForOwner,
  clearCartForOwner,
  mergeGuestCartIntoUserCart,
} from '../services/cart.service';

import { AuthenticatedRequest } from '../middlewares/auth.middleware';

const GUEST_CART_COOKIE = 'guestCartId';

const guestCartCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? ('none' as const) : ('lax' as const),
  path: '/',
  maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
};

/*
 * ============================================================
 * CART OWNER RESOLUTION
 * ============================================================
 *
 * Authenticated customer:
 *   → use customer userId
 *
 * Guest:
 *   → use guestCartId cookie
 *
 * If a guest does not have a cart ID yet, generate one here.
 * ============================================================
 */

const resolveCartOwner = (req: AuthenticatedRequest, res: Response) => {
  if (req.user?.userId) {
    return {
      type: 'USER' as const,
      userId: req.user.userId,
    };
  }

  let guestId = req.cookies?.[GUEST_CART_COOKIE];

  if (!guestId) {
    guestId = randomUUID();

    res.cookie(GUEST_CART_COOKIE, guestId, guestCartCookieOptions);
  }

  return {
    type: 'GUEST' as const,
    guestId,
  };
};

/*
 * ============================================================
 * ADD TO CART
 * ============================================================
 */

export const addToCartController = async (req: AuthenticatedRequest, res: Response) => {
  const owner = resolveCartOwner(req, res);

  const cart = await addToCartForOwner(owner, req.body);

  res.status(200).json({
    success: true,
    message: 'Item added to cart successfully',
    data: cart,
  });
};

/*
 * ============================================================
 * GET CART
 * ============================================================
 */

export const getCartController = async (req: AuthenticatedRequest, res: Response) => {
  const owner = resolveCartOwner(req, res);

  const cart = await getCartForOwner(owner);

  res.status(200).json({
    success: true,
    data: cart,
  });
};

/*
 * ============================================================
 * UPDATE CART ITEM
 * ============================================================
 */

export const updateCartItemController = async (req: AuthenticatedRequest, res: Response) => {
  const owner = resolveCartOwner(req, res);

  /*

* Backward compatibility:
*
* Existing customer cart UI sends:
*
* PATCH /cart/items/:variantId
* {
* quantity: 2
* }
*
* In that case type is not present in the body.
*
* Since the route contains variantId, this is a PRODUCT
* cart item.
*
* Bundle updates continue to explicitly send:
* {
* type: "BUNDLE",
* bundleId: "..."
* }
  */

  const type = req.body.type ?? (req.params.variantId ? 'PRODUCT' : undefined);

  const cart = await updateCartItemForOwner(
    owner,
    {
      type,
      variantId: req.body.variantId ?? req.params.variantId,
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

/*
 * ============================================================
 * REMOVE CART ITEM
 * ============================================================
 */

export const removeCartItemController = async (req: AuthenticatedRequest, res: Response) => {
  const owner = resolveCartOwner(req, res);

  const type = req.body?.type ?? (req.params.variantId ? 'PRODUCT' : undefined);

  const cart = await removeCartItemForOwner(owner, {
    type,
    variantId: req.body?.variantId ?? req.params.variantId,
    bundleId: req.body?.bundleId,
  });

  res.status(200).json({
    success: true,
    message: 'Item removed from cart successfully',
    data: cart,
  });
};

/*
 * ============================================================
 * CLEAR CART
 * ============================================================
 */

export const clearCartController = async (req: AuthenticatedRequest, res: Response) => {
  const owner = resolveCartOwner(req, res);

  const cart = await clearCartForOwner(owner);

  res.status(200).json({
    success: true,
    message: 'Cart cleared successfully',
    data: cart,
  });
};

/*
 * ============================================================
 * MERGE GUEST CART INTO USER CART
 * ============================================================
 *
 * This endpoint is called after a guest successfully logs in.
 *
 * Guest cart ID:
 *   → read from guestCartId cookie
 *
 * User:
 *   → read from authenticated request
 *
 * Merge succeeds completely:
 *   → guest cart is deleted by the service
 *   → guestCartId cookie is cleared
 *
 * Merge fails:
 *   → guest cart remains untouched
 *   → cookie remains available
 * ============================================================
 */

export const mergeGuestCartController = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.userId;

  if (!userId) {
    res.status(401).json({
      success: false,
      message: 'Authentication required',
    });
    return;
  }

  const guestId = req.cookies?.[GUEST_CART_COOKIE];

  if (!guestId) {
    const cart = await getCartForOwner({
      type: 'USER',
      userId,
    });

    res.status(200).json({
      success: true,
      message: 'No guest cart to merge',
      data: cart,
    });
    return;
  }

  const cart = await mergeGuestCartIntoUserCart(userId, guestId);

  res.clearCookie(GUEST_CART_COOKIE, guestCartCookieOptions);

  res.status(200).json({
    success: true,
    message: 'Guest cart merged successfully',
    data: cart,
  });
};
