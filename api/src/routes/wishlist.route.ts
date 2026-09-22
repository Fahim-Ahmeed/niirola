import { Router } from 'express';

import {
  addToWishlistController,
  clearWishlistController,
  getWishlistController,
  mergeGuestWishlistController,
  removeFromWishlistController,
} from '../controllers/wishlist.controller';

import { authMiddleware } from '../middlewares/auth.middleware';
import { optionalAuthMiddleware } from '../middlewares/optional-auth.middleware';

import { validate } from '../middlewares/validate.middleware';

import { addToWishlistValidator } from '../validators/wishlist.validators';

const router = Router();

/**
 * Get wishlist
 * Guest + authenticated
 */
router.get('/', optionalAuthMiddleware, getWishlistController);

/**
 * Add product variant to wishlist
 * Guest + authenticated
 */
router.post(
  '/items',
  optionalAuthMiddleware,
  validate(addToWishlistValidator),
  addToWishlistController,
);

/**
 * Remove product variant from wishlist
 * Guest + authenticated
 */
router.delete('/items/:variantId', optionalAuthMiddleware, removeFromWishlistController);

/**
 * Clear wishlist
 * Guest + authenticated
 */
router.delete('/', optionalAuthMiddleware, clearWishlistController);

/**
 * Merge guest wishlist after login
 * Authenticated only
 */
router.post('/merge', authMiddleware, mergeGuestWishlistController);

export default router;
