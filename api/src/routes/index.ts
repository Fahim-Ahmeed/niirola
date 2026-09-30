import { Router } from 'express';
import storefrontAppearanceOverrideRoutes from './storefront-appearance-override.routes';
import shippingPolicyRoutes from './shipping-policy.route';
import shippingPoliciesRoutes from './shipping-policies.route';
import storefrontSettingsRoutes from './storefront-settings.route';
import authRoutes from './auth.routes';
import adminRoutes from './admin.routes';
import productRoutes from './product.routes';
import bundleRoutes from './bundle.routes';
import bannerRoutes from './banner.routes';
import brandRoutes from './brand.routes';
import categoryRoutes from './category.routes';
import productVariantRoutes from './product-variant.routes';
import cartRoutes from './cart.route';
import wishlistRoutes from './wishlist.route';
import addressRoutes from './address.route';
import shippingRoutes from './shipping.route';
import checkoutRoutes from './checkout.route';
import paymentRoutes from './payment.route';
import orderRoutes from './order.route';
import userRoutes from './user.route';
import customerRoutes from './customer.routes';
import mediaRoutes from './media.routes';
import mediaFolderRoutes from './media-folder.routes';
import shippingRateRoutes from './shipping-rate.route';
import courierProviderRoutes from './courier-provider.route';
import courierSelectionRoutes from './courier-selection.route';
import shipmentRoutes from './shipment.route';
import courierWebhookRoutes from './courier-webhook.routes';
import locationRoutes from './location.routes';
import shippingZoneLocationRuleRoutes from './shipping-zone-location-rule.routes';
const router = Router();

router.use('/auth', authRoutes);

router.use('/user', userRoutes);

router.use('/admin', adminRoutes);
router.use('/storefront-settings', storefrontSettingsRoutes);
router.use(
  '/appearance-overrides',
  storefrontAppearanceOverrideRoutes,
);
router.use('/product', productRoutes);
router.use('/bundle', bundleRoutes);
router.use('/brands', brandRoutes);

router.use('/categories', categoryRoutes);
router.use('/banners', bannerRoutes);
router.use('/product-variants', productVariantRoutes);

router.use('/cart', cartRoutes);

router.use('/wishlist', wishlistRoutes);

router.use('/addresses', addressRoutes);

router.use('/locations', locationRoutes);

router.use('/shipping', shippingRoutes);

router.use('/checkout', checkoutRoutes);

router.use('/payment', paymentRoutes);

router.use('/shipments', shipmentRoutes);

router.use('/orders', orderRoutes);

router.use('/courier-webhooks', courierWebhookRoutes);

router.use('/media/folders', mediaFolderRoutes);
router.use('/media', mediaRoutes);
router.use('/courier-providers', courierProviderRoutes);

router.use('/customers', customerRoutes);

/* -------------------------------------------------------------------------- */
/*                           Shipping Policy                                  */
/* -------------------------------------------------------------------------- */

/**
 * Customer-facing active shipping policy.
 *
 * GET /shipping-policy
 */
router.use('/shipping-policy', shippingPolicyRoutes);

/**
 * Admin shipping policy management.
 *
 * GET    /shipping-policies
 * POST   /shipping-policies
 * GET    /shipping-policies/:policyId
 * PATCH  /shipping-policies/:policyId
 * PATCH  /shipping-policies/:policyId/status
 */
router.use('/shipping-policies', shippingPoliciesRoutes);

router.use('/shipping-rates', shippingRateRoutes);

router.use('/courier-selection', courierSelectionRoutes);

router.use('/shipping-zone-location-rules', shippingZoneLocationRuleRoutes);

export default router;
