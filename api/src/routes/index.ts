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

const router = Router();

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/products', productRoutes);
router.use('/brands', brandRoutes);
router.use('/categories', categoryRoutes);
router.use('/product-variants', productVariantRoutes);
router.use('/cart', cartRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/addresses', addressRoutes);
router.use('/shipping', shippingRoutes);

export default router;
