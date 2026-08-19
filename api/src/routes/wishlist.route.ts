import { Router } from 'express';
import {
  addToWishlistController,
  getWishlistController,
  removeFromWishlistController,
  clearWishlistController,
} from '../controllers/wishlist.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { addToWishlistValidator } from '../validators/wishlist.validators';

const router = Router();

// Get current user's wishlist
router.get('/', authMiddleware, getWishlistController);

// Add product to wishlist
router.post('/products', authMiddleware, validate(addToWishlistValidator), addToWishlistController);

// Remove product from wishlist
router.delete('/products/:productId', authMiddleware, removeFromWishlistController);

// Clear wishlist
router.delete('/', authMiddleware, clearWishlistController);

export default router;
