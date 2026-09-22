import mongoose, { ClientSession, Types } from 'mongoose';

import { Address, Cart, Order, Product, ProductVariant } from '../models';

import type { CheckoutInput } from '../validators/checkout.validators';

import { confirmOrderWithSession } from './order.service';

import { resolveShippingZone } from './shipping.service';

import { resolveShippingZoneByAddressLocation } from './shipping-zone-location-rule.service';

import {
  calculateCodAdvance,
  calculateFreeDeliveryEligibility,
  createShippingPolicySnapshot,
  getActiveShippingPolicy,
} from './shipping-policy.service';

/*
 * ============================================================
 * INTERNAL CHECKOUT CALCULATION TYPES
 * ============================================================
 */

interface CheckoutCalculationItem {
  type: 'PRODUCT';

  product: Types.ObjectId;

  variant: Types.ObjectId;

  name: string;

  sku: string;

  price: number;

  quantity: number;

  total: number;
}

interface CheckoutCalculationResult {
  items: CheckoutCalculationItem[];

  subtotal: number;

  discountAmount: number;

  shippingZone: {
    id: Types.ObjectId;

    type: 'INSIDE_DHAKA' | 'DHAKA_SUBURBAN' | 'OUTSIDE_DHAKA';

    name: string;

    deliveryCharge: number;

    estimatedDelivery: {
      minDays: number;
      maxDays: number;
    };
  };

  standardShippingCharge: number;

  customerShippingCharge: number;

  freeDelivery: {
    eligible: boolean;
  };

  totalAmount: number;

  paymentMethod: CheckoutInput['paymentMethod'];

  codAdvance: {
    required: boolean;

    amount: number;

    codAmount: number;
  };
}

/*
 * ============================================================
 * RESOLVE CHECKOUT ITEMS
 * ============================================================
 *
 * Supports:
 *
 * 1. Buy Now
 * 2. Current user's cart
 *
 * Bundle checkout remains unsupported for now.
 * ============================================================
 */

const resolveCheckoutItems = async (
  userId: string,
  data: CheckoutInput,
  session?: ClientSession,
) => {
  /*
   * ----------------------------------------------------------
   * BUY NOW
   * ----------------------------------------------------------
   */

  if (data.buyNow) {
    return [
      {
        product: data.buyNow.productId,

        variant: data.buyNow.variantId,

        quantity: data.buyNow.quantity,
      },
    ];
  }

  /*
   * ----------------------------------------------------------
   * CART
   * ----------------------------------------------------------
   */

  const cart = await Cart.findOne({
    user: userId,
  })
    .session(session ?? null)
    .lean();

  if (!cart || cart.items.length === 0) {
    throw new Error('CART_EMPTY');
  }

  return cart.items.map((cartItem) => {
    /*
     * Current checkout flow supports PRODUCT items only.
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
};

/*
 * ============================================================
 * GET CHECKOUT ADDRESS
 * ============================================================
 */

const getCheckoutAddress = async (userId: string, addressId: string, session?: ClientSession) => {
  if (!Types.ObjectId.isValid(addressId)) {
    throw new Error('INVALID_ADDRESS_ID');
  }

  const address = await Address.findOne({
    _id: addressId,

    user: userId,
  })
    .session(session ?? null)
    .lean();

  if (!address) {
    throw new Error('ADDRESS_NOT_FOUND');
  }

  return address;
};

/*
 * ============================================================
 * BUILD CHECKOUT ITEMS + SUBTOTAL
 * ============================================================
 *
 * All product/variant information comes from the database.
 *
 * Frontend pricing is never trusted.
 * ============================================================
 */

const buildCheckoutItems = async (
  checkoutItems: Array<{
    product: string | Types.ObjectId;

    variant: string | Types.ObjectId;

    quantity: number;
  }>,
  session?: ClientSession,
) => {
  const items: CheckoutCalculationItem[] = [];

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
    })
      .session(session ?? null)
      .lean();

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
    })
      .session(session ?? null)
      .lean();

    if (!variant) {
      throw new Error('PRODUCT_VARIANT_NOT_FOUND');
    }

    /*
     * --------------------------------------------------------
     * Stock validation
     * --------------------------------------------------------
     *
     * Preview:
     *   validates current availability.
     *
     * Actual checkout:
     *   final stock mutation happens during confirmation.
     */

    if (variant.stockQuantity < checkoutItem.quantity) {
      throw new Error('INSUFFICIENT_STOCK');
    }

    /*
     * --------------------------------------------------------
     * Server-authoritative selling price
     * --------------------------------------------------------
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
     * Checkout calculation item
     * --------------------------------------------------------
     */

    items.push({
      type: 'PRODUCT',

      product: product._id,

      variant: variant._id,

      name: product.name,

      sku: variant.sku,

      price: sellingPrice,

      quantity: checkoutItem.quantity,

      total: itemTotal,
    });
  }

  return {
    items,

    subtotal,
  };
};

/*
 * ============================================================
 * RESOLVE SHIPPING ZONE
 * ============================================================
 *
 * IMPORTANT:
 *
 * This is the authoritative address → Niirola zone flow.
 *
 * 1. Address district is validated.
 * 2. Exact UPAZILA/THANA rule is checked.
 * 3. District fallback rule is checked.
 * 4. Resolved zone type is mapped to the active
 *    ShippingZone configuration.
 *
 * No geographic hardcoding exists here.
 * ============================================================
 */

const resolveCheckoutShippingZone = async (
  address: Awaited<ReturnType<typeof getCheckoutAddress>>,
  session?: ClientSession,
) => {
  const resolvedLocation = await resolveShippingZoneByAddressLocation(
    {
      districtId: address.district.toString(),

      parentLocationId: address.parentLocation ? address.parentLocation.toString() : null,

      parentLocationType: address.parentLocationType ?? null,
    },
    session,
  );

  const shippingZone = await resolveShippingZone(
    {
      type: resolvedLocation.zoneType,
    },
    session,
  );

  return {
    shippingZone,

    resolution: resolvedLocation,
  };
};

/*
 * ============================================================
 * CALCULATE CHECKOUT
 * ============================================================
 *
 * SINGLE SOURCE OF TRUTH FOR CHECKOUT MONEY.
 *
 * Used by:
 *
 * - checkout preview
 * - actual checkout
 *
 * This prevents preview/order calculation drift.
 *
 * IMPORTANT:
 *
 * This function only calculates.
 *
 * It does NOT:
 *
 * - create Order
 * - deduct stock
 * - clear cart
 * - initiate payment
 * ============================================================
 */

const calculateCheckout = async (
  userId: string,
  data: CheckoutInput,
  session?: ClientSession,
): Promise<CheckoutCalculationResult> => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  if (!Types.ObjectId.isValid(data.addressId)) {
    throw new Error('INVALID_ADDRESS_ID');
  }

  /*
   * ============================================================
   * 1. RESOLVE CHECKOUT ITEMS
   * ============================================================
   */

  const checkoutItems = await resolveCheckoutItems(userId, data, session);

  /*
   * ============================================================
   * 2. RESOLVE ADDRESS
   * ============================================================
   */

  const address = await getCheckoutAddress(userId, data.addressId, session);

  /*
   * ============================================================
   * 3. RESOLVE SHIPPING ZONE
   * ============================================================
   */

  const { shippingZone } = await resolveCheckoutShippingZone(address, session);

  /*
   * ============================================================
   * 4. PRODUCT + VARIANT + SUBTOTAL
   * ============================================================
   */

  const { items, subtotal } = await buildCheckoutItems(checkoutItems, session);

  /*
   * ============================================================
   * 5. DISCOUNT
   * ============================================================
   *
   * Promotion/coupon engine is not implemented yet.
   */

  const discountAmount = 0;

  /*
   * ============================================================
   * 6. SHIPPING POLICY
   * ============================================================
   */

  const shippingPolicy = await getActiveShippingPolicy(session);

  /*
   * `deliveryCharge` is Niirola's configured
   * customer-facing standard charge.
   *
   * It is NOT courier operational cost.
   */

  const standardShippingCharge = shippingZone.deliveryCharge;

  const freeDeliveryEligibility = await calculateFreeDeliveryEligibility({
    subtotal,

    discountAmount,

    policy: shippingPolicy,
  });

  const customerShippingCharge = freeDeliveryEligibility.eligible ? 0 : standardShippingCharge;

  /*
   * ============================================================
   * 7. ORDER TOTAL
   * ============================================================
   */

  const totalAmount = subtotal - discountAmount + customerShippingCharge;

  /*
   * ============================================================
   * 8. COD ADVANCE
   * ============================================================
   */

  const paymentMethod = data.paymentMethod;

  const codAdvanceCalculation = await calculateCodAdvance({
    paymentMethod,

    shippingZone: shippingZone.type,

    totalAmount,

    policy: shippingPolicy,
  });

  /*
   * ============================================================
   * 9. RETURN AUTHORITATIVE CALCULATION
   * ============================================================
   */

  return {
    items,

    subtotal,

    discountAmount,

    shippingZone: {
      id: shippingZone._id,

      type: shippingZone.type,

      name: shippingZone.name,

      deliveryCharge: standardShippingCharge,

      estimatedDelivery: {
        minDays: shippingZone.estimatedDelivery.minDays,
        maxDays: shippingZone.estimatedDelivery.maxDays,
      },
    },

    standardShippingCharge,

    customerShippingCharge,

    freeDelivery: {
      eligible: freeDeliveryEligibility.eligible,
    },

    totalAmount,

    paymentMethod,

    codAdvance: {
      required: codAdvanceCalculation.required,

      amount: codAdvanceCalculation.amount,

      codAmount: codAdvanceCalculation.codAmount,
    },
  };
};

/*
 * ============================================================
 * CHECKOUT PREVIEW
 * ============================================================
 *
 * READ-ONLY.
 * ============================================================
 */

export const previewCheckout = async (userId: string, data: CheckoutInput) => {
  return calculateCheckout(userId, data);
};

/*
 * ============================================================
 * ACTUAL CHECKOUT / CREATE ORDER
 * ============================================================
 *
 * Flow:
 *
 * Normal COD:
 *   pending → confirmed
 *
 * COD + advance:
 *   pending → payment required
 *
 * Online payment:
 *   pending → payment required
 *
 * Stock deduction and cart finalization are handled by
 * confirmOrderWithSession().
 * ============================================================
 */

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
     * ========================================================
     * 1. CALCULATE AUTHORITATIVE CHECKOUT
     * ========================================================
     */

    const calculation = await calculateCheckout(userId, data, session);

    /*
     * ========================================================
     * 2. GET ACTIVE SHIPPING POLICY
     * ========================================================
     */

    const shippingPolicy = await getActiveShippingPolicy(session);

    /*
     * ========================================================
     * 3. CREATE IMMUTABLE SHIPPING POLICY SNAPSHOT
     * ========================================================
     */

    const shippingPolicySnapshot = await createShippingPolicySnapshot({
      subtotal: calculation.subtotal,

      discountAmount: calculation.discountAmount,

      customerShippingCharge: calculation.customerShippingCharge,

      shippingZone: calculation.shippingZone.type,

      policy: shippingPolicy,
    });

    /*
     * ========================================================
     * 4. RESOLVE ADDRESS FOR IMMUTABLE ORDER SNAPSHOT
     * ========================================================
     */

    const address = await getCheckoutAddress(userId, data.addressId, session);

    /*
     * ========================================================
     * 5. BUILD ORDER ITEMS
     * ========================================================
     */

    const orderItems = calculation.items.map((item) => ({
      type: 'PRODUCT' as const,

      product: item.product,

      variant: item.variant,

      name: item.name,

      sku: item.sku,

      price: item.price,

      quantity: item.quantity,

      components: [] as [],
    }));

    /*
     * ========================================================
     * 6. PAYMENT AMOUNTS
     * ========================================================
     */

    const advanceAmount = calculation.codAdvance.amount;

    const paidAmount = 0;

    /*
     * Remaining COD is meaningful only
     * for COD orders.
     */

    const codAmount = calculation.paymentMethod === 'COD' ? calculation.codAdvance.codAmount : 0;

    /*
     * ========================================================
     * 7. CREATE PENDING ORDER
     * ========================================================
     */

    const order = new Order({
      user: new Types.ObjectId(userId),

      items: orderItems,

      shippingAddress: {
        /*
         * ----------------------------------------------------
         * Customer identity/contact snapshot
         * ----------------------------------------------------
         */

        firstName: address.firstName,

        lastName: address.lastName,

        email: address.email,

        phone: address.phone,

        /*
         * ----------------------------------------------------
         * Authoritative location snapshot
         * ----------------------------------------------------
         *
         * Current canonical structure:
         *
         * Division
         *   ↓
         * District
         *   ↓
         * Parent Location
         *   ├── UPAZILA → Area
         *   └── THANA
         * ----------------------------------------------------
         */

        division: address.division,

        divisionName: address.divisionName,

        district: address.district,

        districtName: address.districtName,

        parentLocation: address.parentLocation,

        parentLocationType: address.parentLocationType,

        parentLocationName: address.parentLocationName,

        area: address.area ?? null,

        areaName: address.areaName ?? null,

        /*
         * ----------------------------------------------------
         * Address details
         * ----------------------------------------------------
         */

        addressLine: address.addressLine,

        postalCode: address.postalCode,

        /*
         * ----------------------------------------------------
         * Optional coordinates
         * ----------------------------------------------------
         */

        latitude: address.latitude,

        longitude: address.longitude,
      },

      /*
       * --------------------------------------------------------
       * Resolved Niirola ShippingZone reference.
       * --------------------------------------------------------
       */

      shippingZone: calculation.shippingZone.id,
      /* * -------------------------------------------------------- * Immutable estimated delivery snapshot. * -------------------------------------------------------- * * Stores the delivery window that was applicable * when this order was created. * * Future ShippingZone changes must not affect * this order's historical delivery estimate. * -------------------------------------------------------- */
      estimatedDelivery: {
        minDays: calculation.shippingZone.estimatedDelivery.minDays,
        maxDays: calculation.shippingZone.estimatedDelivery.maxDays,
      },
      /*
       * --------------------------------------------------------
       * Immutable shipping policy snapshot.
       * --------------------------------------------------------
       */

      shippingPolicy: shippingPolicySnapshot,

      customerShippingCharge: calculation.customerShippingCharge,

      subtotal: calculation.subtotal,

      discountAmount: calculation.discountAmount,

      totalAmount: calculation.totalAmount,

      paymentMethod: calculation.paymentMethod,

      /*
       * COD advance amount.
       */

      advanceAmount,

      /*
       * Nothing has been paid yet.
       */

      paidAmount,

      /*
       * Remaining COD amount.
       */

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

    await order.save({
      session,
    });

    /*
     * ========================================================
     * 8. NORMAL COD FINALIZATION
     * ========================================================
     *
     * Only normal COD can be confirmed immediately.
     *
     * COD + advance MUST remain pending until the
     * advance payment is successfully verified.
     *
     * Full online payment also remains pending.
     */

    let finalOrder = order;

    if (calculation.paymentMethod === 'COD' && !calculation.codAdvance.required) {
      finalOrder = await confirmOrderWithSession(order._id.toString(), session);
    }

    /*
     * ========================================================
     * 9. COMMIT
     * ========================================================
     */

    await session.commitTransaction();

    return finalOrder;
  } catch (error) {
    await session.abortTransaction();

    throw error;
  } finally {
    await session.endSession();
  }
};
