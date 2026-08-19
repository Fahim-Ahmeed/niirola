import { Router } from 'express';
import {
  addToCartController,
  getCartController,
  updateCartItemController,
  removeCartItemController,
  clearCartController,
} from '../controllers/cart.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { addToCartValidator, updateCartItemValidator } from '../validators/cart.validators';

const router = Router();

// Get current user's cart
router.get('/', authMiddleware, getCartController);

// Add item to cart
router.post('/items', authMiddleware, validate(addToCartValidator), addToCartController);

// Update cart item quantity
router.patch(
  '/items/:variantId',
  authMiddleware,
  validate(updateCartItemValidator),
  updateCartItemController,
);

// Remove item from cart
router.delete('/items/:variantId', authMiddleware, removeCartItemController);

// Clear cart
router.delete('/', authMiddleware, clearCartController);

export default router;
