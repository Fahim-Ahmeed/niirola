import { Router } from 'express';
import authRoutes from './auth.routes';
import adminRoutes from './admin.routes';
import productRoutes from './product.routes';
import brandRoutes from './brand.routes';
import categoryRoutes from './category.routes';
import productVariantRoutes from './product-variant.routes';
import cartRoutes from './cart.route';
import wishlistRoutes from './wishlist.route';
import addressRoutes from './address.route';
import shippingRoutes from './shipping.routes';
import checkoutRoutes from './checkout.route';
import paymentRoutes from './payment.route';
import orderRoutes from './order.route';
import userRoutes from './user.route';

const router = Router();

router.use('/auth', authRoutes);
router.use('/user', userRoutes);
router.use('/admin', adminRoutes);
router.use('/product', productRoutes);
router.use('/brands', brandRoutes);
router.use('/categories', categoryRoutes);
router.use('/product-variants', productVariantRoutes);
router.use('/cart', cartRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/addresses', addressRoutes);
router.use('/shipping', shippingRoutes);
router.use('/checkout', checkoutRoutes);
router.use('/payment', paymentRoutes);
router.use('/orders', orderRoutes);

export default router;
