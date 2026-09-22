import { Router } from 'express';

import {
  addToCartController,
  getCartController,
  updateCartItemController,
  removeCartItemController,
  clearCartController,
  mergeGuestCartController,
} from '../controllers/cart.controller';

import { authMiddleware } from '../middlewares/auth.middleware';
import { optionalAuthMiddleware } from '../middlewares/optional-auth.middleware';

import { validate } from '../middlewares/validate.middleware';

import { addToCartValidator, updateCartItemValidator } from '../validators/cart.validators';

const router = Router();

/*
 * ============================================================
 * CART
 * ============================================================
 *
 * Normal cart operations support both:
 *
 * 1. Authenticated customer
 * 2. Guests
 *
 * Therefore optional authentication is used for these routes.
 *
 * Guest cart ownership is handled through the guestCartId
 * HttpOnly cookie.
 * ============================================================
 */

/*
 * ============================================================
 * GET CART
 * ============================================================
 */

// Get current user / guest cart
router.get('/', optionalAuthMiddleware, getCartController);

/*
 * ============================================================
 * ADD TO CART
 * ============================================================
 */

// Add item to cart
router.post('/items', optionalAuthMiddleware, validate(addToCartValidator), addToCartController);

/*
 * ============================================================
 * UPDATE CART ITEM
 * ============================================================
 */

// Update cart item quantity
router.patch(
  '/items/:variantId',
  optionalAuthMiddleware,
  validate(updateCartItemValidator),
  updateCartItemController,
);

/*
 * ============================================================
 * REMOVE CART ITEM
 * ============================================================
 */

// Remove cart item
router.delete('/items/:variantId', optionalAuthMiddleware, removeCartItemController);

/*
 * ============================================================
 * CLEAR CART
 * ============================================================
 */

// Clear cart
router.delete('/', optionalAuthMiddleware, clearCartController);

/*
 * ============================================================
 * MERGE GUEST CART
 * ============================================================
 *
 * This route requires authentication because the guest cart
 * must be merged into the currently authenticated customer's
 * cart.
 *
 * Guest cart ID:
 *   → read from guestCartId HttpOnly cookie
 *
 * User ID:
 *   → read from customerAccessToken
 *
 * On successful merge:
 *   → guest cart is deleted by the service
 *   → guestCartId cookie is cleared by the controller
 *
 * On failure:
 *   → guest cart remains available
 *   → guestCartId cookie remains available
 * ============================================================
 */

// Merge guest cart into authenticated user's cart
router.post('/merge', authMiddleware, mergeGuestCartController);

export default router;
