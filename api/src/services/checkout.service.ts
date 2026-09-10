import mongoose, { Types } from 'mongoose';

import { Address, Cart, Order, Product, ProductVariant } from '../models';

import { CheckoutInput } from '../validators/checkout.validators';

import { resolveShippingZone } from './shipping.service';

import {
  calculateFreeDeliveryEligibility,
  createShippingPolicySnapshot,
  getActiveShippingPolicy,
} from './shipping-policy.service';

export const checkout = async (userId: string, data: CheckoutInput) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  if (!Types.ObjectId.isValid(data.addressId)) {
    throw new Error('INVALID_ADDRESS_ID');
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    /*
     * ============================================================
     * 1. RESOLVE CHECKOUT ITEMS
     * ============================================================
     *
     * Two possible sources:
     *
     * A. Buy Now
     *    - productId
     *    - variantId
     *    - quantity
     *
     * B. Cart Checkout
     *    - current user's cart items
     *
     * Current checkout flow supports PRODUCT items.
     * Bundle checkout will be handled separately.
     * ============================================================
     */

    let checkoutItems: Array<{
      product: string | Types.ObjectId;
      variant: string | Types.ObjectId;
      quantity: number;
    }>;

    if (data.buyNow) {
      /*
       * --------------------------------------------------------
       * Buy Now
       * --------------------------------------------------------
       *
       * Cart is intentionally not accessed.
       */

      checkoutItems = [
        {
          product: data.buyNow.productId,
          variant: data.buyNow.variantId,
          quantity: data.buyNow.quantity,
        },
      ];
    } else {
      /*
       * --------------------------------------------------------
       * Cart Checkout
       * --------------------------------------------------------
       */

      const cart = await Cart.findOne({
        user: userId,
      }).session(session);

      if (!cart || cart.items.length === 0) {
        throw new Error('CART_EMPTY');
      }

      checkoutItems = cart.items.map((cartItem) => {
        /*
         * Current checkout flow supports PRODUCT items only.
         *
         * Bundle checkout requires:
         * - bundle validation
         * - component stock validation
         * - component snapshot generation
         */

        if (cartItem.type !== 'PRODUCT' || !cartItem.product || !cartItem.variant) {
          throw new Error('UNSUPPORTED_CHECKOUT_ITEM');
        }

        return {
          product: cartItem.product,
          variant: cartItem.variant,
          quantity: cartItem.quantity,
        };
      });
    }

    /*
     * ============================================================
     * 2. GET ADDRESS
     * ============================================================
     *
     * Address ownership is always verified against userId.
     * ============================================================
     */

    const address = await Address.findOne({
      _id: data.addressId,
      user: userId,
    }).session(session);

    if (!address) {
      throw new Error('ADDRESS_NOT_FOUND');
    }

    /*
     * ============================================================
     * 3. RESOLVE SHIPPING ZONE
     * ============================================================
     *
     * ShippingZone determines the customer's delivery charge.
     *
     * Courier operational cost is NOT part of this calculation.
     * That belongs to ShippingRate / Courier / Shipment.
     * ============================================================
     */

    const shippingZone = await resolveShippingZone({
      division: address.division,
      district: address.district,
      area: address.area,
    });

    /*
     * ============================================================
     * 4. PREPARE ORDER ITEMS
     * ============================================================
     */

    const orderItems: Array<{
      type: 'PRODUCT';
      product: Types.ObjectId;
      variant: Types.ObjectId;
      name: string;
      sku: string;
      price: number;
      quantity: number;
      components: [];
    }> = [];

    let subtotal = 0;

    for (const checkoutItem of checkoutItems) {
      /*
       * --------------------------------------------------------
       * Quantity validation
       * --------------------------------------------------------
       */

      if (!Number.isInteger(checkoutItem.quantity) || checkoutItem.quantity < 1) {
        throw new Error('INVALID_QUANTITY');
      }

      /*
       * --------------------------------------------------------
       * Product validation
       * --------------------------------------------------------
       */

      const product = await Product.findOne({
        _id: checkoutItem.product,
        status: 'active',
      }).session(session);

      if (!product) {
        throw new Error('PRODUCT_NOT_FOUND');
      }

      /*
       * --------------------------------------------------------
       * Variant validation
       * --------------------------------------------------------
       */

      const variant = await ProductVariant.findOne({
        _id: checkoutItem.variant,
        product: product._id,
        isActive: true,
      }).session(session);

      if (!variant) {
        throw new Error('PRODUCT_VARIANT_NOT_FOUND');
      }

      /*
       * --------------------------------------------------------
       * Stock validation
       * --------------------------------------------------------
       *
       * Stock is intentionally NOT deducted here.
       *
       * Stock deduction happens after successful and verified
       * payment according to the payment flow.
       * --------------------------------------------------------
       */

      if (variant.stockQuantity < checkoutItem.quantity) {
        throw new Error('INSUFFICIENT_STOCK');
      }

      /*
       * --------------------------------------------------------
       * Current selling price
       * --------------------------------------------------------
       *
       * Never trust frontend pricing.
       */

      const sellingPrice = variant.discountPrice != null ? variant.discountPrice : variant.price;

      const itemTotal = sellingPrice * checkoutItem.quantity;

      subtotal += itemTotal;

      /*
       * --------------------------------------------------------
       * Product name validation
       * --------------------------------------------------------
       */

      if (!product.name) {
        throw new Error('PRODUCT_NAME_NOT_FOUND');
      }

      /*
       * --------------------------------------------------------
       * Immutable order item snapshot
       * --------------------------------------------------------
       */

      orderItems.push({
        type: 'PRODUCT',
        product: product._id,
        variant: variant._id,
        name: product.name,
        sku: variant.sku,
        price: sellingPrice,
        quantity: checkoutItem.quantity,
        components: [],
      });
    }

    /*
     * ============================================================
     * 5. DISCOUNT
     * ============================================================
     *
     * Discount calculation is currently zero because the checkout
     * flow does not yet have a separate promotion/coupon engine.
     *
     * When promotion logic is introduced, this value should be
     * calculated server-side before creating the policy snapshot.
     * ============================================================
     */

    const discountAmount = 0;

    /*
     * ============================================================
     * 6. SHIPPING POLICY + CUSTOMER SHIPPING CHARGE
     * ============================================================
     *
     * ShippingZone provides the standard customer-facing charge.
     *
     * ShippingPolicy determines whether the customer qualifies
     * for free delivery.
     *
     * The active policy is loaded ONCE and reused for both:
     * - eligibility calculation
     * - historical order snapshot
     * ============================================================
     */

    const shippingPolicy = await getActiveShippingPolicy();

    const standardShippingCharge = shippingZone.deliveryCharge;

    const freeDeliveryEligibility = await calculateFreeDeliveryEligibility({
      subtotal,
      discountAmount,
      policy: shippingPolicy,
    });

    const customerShippingCharge = freeDeliveryEligibility.eligible ? 0 : standardShippingCharge;

    /*
     * ============================================================
     * 7. CREATE SHIPPING POLICY SNAPSHOT
     * ============================================================
     *
     * The order stores a snapshot instead of the live policy.
     *
     * Therefore future admin policy changes cannot alter the
     * historical order's shipping decision.
     * ============================================================
     */

    const shippingPolicySnapshot = await createShippingPolicySnapshot({
      subtotal,
      discountAmount,
      customerShippingCharge,
      policy: shippingPolicy,
    });

    /*
     * ============================================================
     * 8. CALCULATE ORDER TOTAL
     * ============================================================
     */

    const totalAmount = subtotal - discountAmount + customerShippingCharge;

    /*
     * ============================================================
     * 9. PAYMENT SNAPSHOT
     * ============================================================
     *
     * At checkout:
     *
     * PREPAID
     * - Nothing has been paid yet.
     * - Payment will be processed after order creation.
     *
     * COD
     * - Full order amount remains collectible.
     *
     * Stock is NOT deducted here.
     * Cart is NOT cleared here.
     * ============================================================
     */

    const paymentMethod = data.paymentMethod;

    if (paymentMethod !== 'PREPAID' && paymentMethod !== 'COD') {
      throw new Error('INVALID_PAYMENT_METHOD');
    }

    const advanceAmount = 0;
    const paidAmount = 0;

    const codAmount = paymentMethod === 'COD' ? totalAmount : 0;

    /*
     * ============================================================
     * 10. CREATE PENDING ORDER
     * ============================================================
     *
     * `new Order().save({ session })` is intentionally used instead
     * of `Order.create(document, { session })` because the current
     * Mongoose typings do not support the latter overload.
     * ============================================================
     */

    const order = new Order({
      user: new Types.ObjectId(userId),

      items: orderItems,

      shippingAddress: {
        firstName: address.firstName,
        lastName: address.lastName,
        email: address.email,
        phone: address.phone,

        division: address.division,
        district: address.district,
        upazila: address.upazila,
        area: address.area,

        divisionName: address.divisionName,
        districtName: address.districtName,
        upazilaName: address.upazilaName,
        areaName: address.areaName,

        addressLine: address.addressLine,
        postalCode: address.postalCode,

        latitude: address.latitude,
        longitude: address.longitude,
      },

      /*
       * IMPORTANT:
       * Store the actual ShippingZone ObjectId.
       * Do NOT store shippingZone.type here.
       */

      shippingZone: shippingZone._id,

      /*
       * IMPORTANT:
       * Store the calculated immutable snapshot, not the live
       * ShippingPolicy document.
       */

      shippingPolicy: shippingPolicySnapshot,

      customerShippingCharge,

      subtotal,

      discountAmount,

      totalAmount,

      paymentMethod,

      advanceAmount,

      paidAmount,

      codAmount,

      status: 'pending',

      risk: {
        level: 'LOW',
        score: 0,
        status: 'PENDING',
        reasons: [],
      },

      trackingHistory: [
        {
          status: 'pending',
          note: 'Order placed successfully.',
          timestamp: new Date(),
          source: 'SYSTEM',
        },
      ],
    });

    await order.save({ session });

    /*
     * ============================================================
     * 11. COMMIT TRANSACTION
     * ============================================================
     *
     * At this point:
     * - Order exists
     * - Stock is unchanged
     * - Cart is unchanged
     * - Payment can be initiated separately
     * ============================================================
     */

    await session.commitTransaction();

    return order;
  } catch (error) {
    /*
     * Roll back everything performed inside this transaction.
     */

    await session.abortTransaction();

    throw error;
  } finally {
    await session.endSession();
  }
};
