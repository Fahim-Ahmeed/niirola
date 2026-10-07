import mongoose, { ClientSession, Types } from 'mongoose';
import { Bundle } from '../models/bundle.model';
import {
  Address,
  Cart,
  Order,
  OrderNumberCounter,
  Product,
  ProductVariant,
} from '../models';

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
import { getStorefrontSettings } from './storefront-settings.service';
import { triggerShippingAssignmentAfterOrderConfirmation } from './shipping-assignment-trigger.service';
/*
 * ============================================================
 * ORDER NUMBER GENERATOR
 * ============================================================
 *
 * Format:
 *
 * NR-YYYYMMDD-000001
 *
 * Example:
 *
 * NR-20261007-000123
 *
 * The sequence is maintained by MongoDB using an atomic
 * findOneAndUpdate operation.
 *
 * This prevents duplicate order numbers when multiple
 * customers place orders simultaneously.
 * ============================================================
 */

const generateOrderNumber = async (
  session: ClientSession,
): Promise<string> => {
const getDhakaDateKey = (date: Date) => {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(date)
    .replace(/-/g, '');
};
const dateKey = getDhakaDateKey(new Date());
  const counter = await OrderNumberCounter.findOneAndUpdate(
    {
      date: dateKey,
    },
    {
      $inc: {
        sequence: 1,
      },
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
      session,
    },
  );

  if (!counter) {
    throw new Error('ORDER_NUMBER_GENERATION_FAILED');
  }

  if (counter.sequence > 999999) {
    throw new Error('ORDER_NUMBER_DAILY_LIMIT_REACHED');
  }

  const sequence = String(counter.sequence).padStart(6, '0');

  return `NR-${dateKey}-${sequence}`;
};

/*
 * ============================================================
 * INTERNAL CHECKOUT CALCULATION TYPES
 * ============================================================
 */

interface CheckoutCalculationItem {
  type: 'PRODUCT' | 'BUNDLE';

  product?: Types.ObjectId;
  variant?: Types.ObjectId;

  bundle?: Types.ObjectId;

  name: string;
  sku: string;
  price: number;
  quantity: number;
  total: number;

  /*
   * Unit weight of the checkout item.
   *
   * PRODUCT:
   *   ProductVariant.weight
   *
   * BUNDLE:
   *   Sum of component weights × component quantities
   */
  weight: number;

  components?: Array<{
    product: Types.ObjectId;
    productName: string;
    variant: Types.ObjectId;
    variantSku: string;
    unitPrice: number;
    quantity: number;
    weight: number;
  }>;
}

interface CheckoutCalculationResult {
  items: CheckoutCalculationItem[];

  subtotal: number;

  /*
   * Immutable shipment weight calculated from
   * authoritative ProductVariant weight data.
   */
  totalWeight: number;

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
 * Bundle checkout remains cart-based.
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
   *
   * Buy Now currently supports PRODUCT checkout only.
   * Bundle checkout is currently cart-based.
   * ----------------------------------------------------------
   */

  if (data.buyNow) {
    return [
      {
        type: 'PRODUCT' as const,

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
     * --------------------------------------------------------
     * PRODUCT
     * --------------------------------------------------------
     */

    if (cartItem.type === 'PRODUCT') {
      if (!cartItem.product || !cartItem.variant) {
        throw new Error('UNSUPPORTED_CHECKOUT_ITEM');
      }

      return {
        type: 'PRODUCT' as const,

        product: cartItem.product,

        variant: cartItem.variant,

        quantity: cartItem.quantity,
      };
    }

    /*
     * --------------------------------------------------------
     * BUNDLE
     * --------------------------------------------------------
     */

    if (cartItem.type === 'BUNDLE') {
      if (!cartItem.bundle) {
        throw new Error('UNSUPPORTED_CHECKOUT_ITEM');
      }

      return {
        type: 'BUNDLE' as const,

        bundle: cartItem.bundle,

        quantity: cartItem.quantity,
      };
    }

    throw new Error('UNSUPPORTED_CHECKOUT_ITEM');
  });
};

/*
 * ============================================================
 * GET CHECKOUT ADDRESS
 * ============================================================
 */

const getCheckoutAddress = async (
  userId: string,
  addressId: string,
  session?: ClientSession,
) => {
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
 * BUILD CHECKOUT ITEMS + SUBTOTAL + WEIGHT
 * ============================================================
 *
 * All product/variant information comes from the database.
 *
 * Frontend pricing and weight are never trusted.
 * ============================================================
 */

const buildCheckoutItems = async (
  checkoutItems: Array<
    | {
        type: 'PRODUCT';

        product: string | Types.ObjectId;

        variant: string | Types.ObjectId;

        quantity: number;
      }
    | {
        type: 'BUNDLE';

        bundle: string | Types.ObjectId;

        quantity: number;
      }
  >,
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
     * ========================================================
     * PRODUCT CHECKOUT ITEM
     * ========================================================
     */

    if (checkoutItem.type === 'PRODUCT') {
      /*
       * ------------------------------------------------------
       * Product validation
       * ------------------------------------------------------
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
       * ------------------------------------------------------
       * Variant validation
       * ------------------------------------------------------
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
       * ------------------------------------------------------
       * Stock validation
       * ------------------------------------------------------
       */

      if (variant.stockQuantity < checkoutItem.quantity) {
        throw new Error('INSUFFICIENT_STOCK');
      }

      /*
       * ------------------------------------------------------
       * Server-authoritative selling price
       * ------------------------------------------------------
       */

      const sellingPrice =
        variant.discountPrice != null ? variant.discountPrice : variant.price;

      const itemTotal = sellingPrice * checkoutItem.quantity;

      subtotal += itemTotal;

      /*
       * ------------------------------------------------------
       * Product name validation
       * ------------------------------------------------------
       */

      if (!product.name) {
        throw new Error('PRODUCT_NAME_NOT_FOUND');
      }

      /*
       * ------------------------------------------------------
       * Product weight validation
       * ------------------------------------------------------
       *
       * Weight must come from the ProductVariant stored
       * in the database.
       *
       * Frontend cannot control shipment weight.
       * ------------------------------------------------------
       */

      if (!Number.isFinite(variant.weight) || variant.weight < 0) {
        throw new Error('INVALID_PRODUCT_WEIGHT');
      }

      /*
       * ------------------------------------------------------
       * Checkout calculation item
       * ------------------------------------------------------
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

        /*
         * Unit weight of one Product item.
         */
        weight: variant.weight,
      });

      continue;
    }

    /*
     * ========================================================
     * BUNDLE CHECKOUT ITEM
     * ========================================================
     */

    const bundle = await Bundle.findOne({
      _id: checkoutItem.bundle,

      status: 'active',
    })
      .populate({
        path: 'items.productVariant',
        select: 'product sku price discountPrice stockQuantity isActive weight',
        populate: {
          path: 'product',
          select: 'name',
        },
      })
      .session(session ?? null)
      .lean();

    if (!bundle) {
      throw new Error('BUNDLE_NOT_FOUND');
    }

    /*
     * --------------------------------------------------------
     * Bundle schedule validation
     * --------------------------------------------------------
     */

    const now = new Date();

    if (bundle.startAt && bundle.startAt > now) {
      throw new Error('BUNDLE_NOT_AVAILABLE');
    }

    if (bundle.endAt && bundle.endAt <= now) {
      throw new Error('BUNDLE_EXPIRED');
    }

    /*
     * --------------------------------------------------------
     * Bundle component stock validation
     * --------------------------------------------------------
     *
     * A bundle has no independent stock.
     *
     * Required component stock =
     *
     * component.quantity × bundle quantity
     * --------------------------------------------------------
     */

    const components: Array<{
      product: Types.ObjectId;
      productName: string;
      variant: Types.ObjectId;
      variantSku: string;
      unitPrice: number;
      quantity: number;
      weight: number;
    }> = [];

    /*
     * Weight of ONE complete bundle.
     *
     * Example:
     *
     * 100g + 100g + 50g = 250g
     */
    let bundleWeight = 0;

    for (const bundleItem of bundle.items) {
      const variant = bundleItem.productVariant as unknown as {
        _id: Types.ObjectId;

        product: {
          _id: Types.ObjectId;
          name: string;
        };

        sku: string;

        price: number;

        discountPrice?: number | null;

        stockQuantity: number;

        isActive: boolean;

        weight: number;
      } | null;

      if (!variant || !variant.isActive) {
        throw new Error('BUNDLE_NOT_AVAILABLE');
      }

      /*
       * ------------------------------------------------------
       * Component weight validation
       * ------------------------------------------------------
       */

      if (!Number.isFinite(variant.weight) || variant.weight < 0) {
        throw new Error('INVALID_BUNDLE_COMPONENT_WEIGHT');
      }

      const requiredQuantity =
        bundleItem.quantity * checkoutItem.quantity;

      if (variant.stockQuantity < requiredQuantity) {
        throw new Error('INSUFFICIENT_BUNDLE_STOCK');
      }

      /*
       * ------------------------------------------------------
       * Immutable component snapshot.
       *
       * This is what order confirmation will later use
       * for stock deduction.
       * ------------------------------------------------------
       */

      components.push({
        product: variant.product._id,

        productName: variant.product.name,

        variant: variant._id,

        variantSku: variant.sku,

        unitPrice: variant.discountPrice ?? variant.price,

        quantity: bundleItem.quantity,

        weight: variant.weight,
      });

      /*
       * ------------------------------------------------------
       * Calculate weight of ONE bundle.
       * ------------------------------------------------------
       */

      bundleWeight += variant.weight * bundleItem.quantity;
    }

    /*
     * --------------------------------------------------------
     * Bundle weight validation
     * --------------------------------------------------------
     */

    if (!Number.isFinite(bundleWeight) || bundleWeight < 0) {
      throw new Error('INVALID_BUNDLE_WEIGHT');
    }

    /*
     * --------------------------------------------------------
     * Bundle selling price
     * --------------------------------------------------------
     *
     * Bundle.sellingPrice is server-controlled.
     * --------------------------------------------------------
     */

    const itemTotal = bundle.sellingPrice * checkoutItem.quantity;

    subtotal += itemTotal;

    /*
     * --------------------------------------------------------
     * Bundle checkout calculation item
     * --------------------------------------------------------
     */

    items.push({
      type: 'BUNDLE',

      bundle: bundle._id,

      name: bundle.name,

      sku: bundle.sku,

      price: bundle.sellingPrice,

      quantity: checkoutItem.quantity,

      total: itemTotal,

      /*
       * Weight of ONE complete bundle.
       */
      weight: bundleWeight,

      components,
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

      parentLocationId: address.parentLocation
        ? address.parentLocation.toString()
        : null,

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
 * SINGLE SOURCE OF TRUTH FOR CHECKOUT MONEY + WEIGHT.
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

  const checkoutItems = await resolveCheckoutItems(
    userId,
    data,
    session,
  );

  /*
   * ============================================================
   * 2. RESOLVE ADDRESS
   * ============================================================
   */

  const address = await getCheckoutAddress(
    userId,
    data.addressId,
    session,
  );

  /*
   * ============================================================
   * 3. RESOLVE SHIPPING ZONE
   * ============================================================
   */

  const { shippingZone } = await resolveCheckoutShippingZone(
    address,
    session,
  );

  /*
   * ============================================================
   * 4. PRODUCT + VARIANT + SUBTOTAL + ITEM WEIGHT
   * ============================================================
   */

  const { items, subtotal } = await buildCheckoutItems(
    checkoutItems,
    session,
  );

  /*
   * ============================================================
   * 5. TOTAL ORDER WEIGHT
   * ============================================================
   *
   * PRODUCT:
   *   variant weight × product quantity
   *
   * BUNDLE:
   *   complete bundle weight × bundle quantity
   *
   * This becomes the immutable shipment weight snapshot.
   * ============================================================
   */

  const totalWeight = items.reduce(
    (sum, item) => sum + item.weight * item.quantity,
    0,
  );

  if (!Number.isFinite(totalWeight) || totalWeight < 0) {
    throw new Error('INVALID_ORDER_WEIGHT');
  }

  /*
   * ============================================================
   * 6. DISCOUNT
   * ============================================================
   *
   * Promotion/coupon engine is not implemented yet.
   */

  const discountAmount = 0;

  /*
   * ============================================================
   * 7. SHIPPING POLICY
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

  const freeDeliveryEligibility =
    await calculateFreeDeliveryEligibility({
      subtotal,

      discountAmount,

      policy: shippingPolicy,
    });

  const customerShippingCharge =
    freeDeliveryEligibility.eligible
      ? 0
      : standardShippingCharge;

  /*
   * ============================================================
   * 8. ORDER TOTAL
   * ============================================================
   */

  const totalAmount =
    subtotal - discountAmount + customerShippingCharge;

  /*
   * ============================================================
   * 9. COD ADVANCE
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
   * 10. RETURN AUTHORITATIVE CALCULATION
   * ============================================================
   */

  return {
    items,

    subtotal,

    totalWeight,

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

export const previewCheckout = async (
  userId: string,
  data: CheckoutInput,
) => {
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

export const checkout = async (
  userId: string,
  data: CheckoutInput,
) => {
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

    const calculation = await calculateCheckout(
      userId,
      data,
      session,
    );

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

    const shippingPolicySnapshot =
      await createShippingPolicySnapshot({
        subtotal: calculation.subtotal,

        discountAmount: calculation.discountAmount,

        customerShippingCharge:
          calculation.customerShippingCharge,

        shippingZone: calculation.shippingZone.type,

        policy: shippingPolicy,
      });

    /*
     * ========================================================
     * 4. RESOLVE ADDRESS FOR IMMUTABLE ORDER SNAPSHOT
     * ========================================================
     */

    const address = await getCheckoutAddress(
      userId,
      data.addressId,
      session,
    );

    /*
     * ========================================================
     * 5. BUILD ORDER ITEMS
     * ========================================================
     */

    const orderItems = calculation.items.map((item) => {
      /*
       * ======================================================
       * PRODUCT ORDER ITEM
       * ======================================================
       */

      if (item.type === 'PRODUCT') {
        if (!item.product || !item.variant) {
          throw new Error('INVALID_PRODUCT_ORDER_ITEM');
        }

        return {
          type: 'PRODUCT' as const,

          product: item.product,

          variant: item.variant,

          name: item.name,

          sku: item.sku,

          price: item.price,

          quantity: item.quantity,

          /*
           * Immutable Product unit weight snapshot.
           */
          weight: item.weight,

          components: [],
        };
      }

      /*
       * ======================================================
       * BUNDLE ORDER ITEM
       * ======================================================
       *
       * The component list is copied from the authoritative
       * checkout calculation.
       *
       * This creates an immutable order-time snapshot of the
       * bundle composition.
       * ======================================================
       */

      if (
        !item.bundle ||
        !item.components ||
        item.components.length === 0
      ) {
        throw new Error('INVALID_BUNDLE_ORDER_ITEM');
      }

      return {
        type: 'BUNDLE' as const,

        bundle: item.bundle,

        name: item.name,

        sku: item.sku,

        price: item.price,

        quantity: item.quantity,

        /*
         * Immutable complete Bundle unit weight snapshot.
         */
        weight: item.weight,

        components: item.components,
      };
    });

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

    const codAmount =
      calculation.paymentMethod === 'COD'
        ? calculation.codAdvance.codAmount
        : 0;


        const orderNumber = await generateOrderNumber(session);
    /*
     * ========================================================
     * 7. CREATE PENDING ORDER
     * ========================================================
     */

    const order = new Order({
  user: new Types.ObjectId(userId),

  orderNumber,

  items: orderItems,

      /*
       * Immutable total shipment weight snapshot.
       *
       * Shipment later uses this value directly.
       */
      totalWeight: calculation.totalWeight,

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

      /*
       * --------------------------------------------------------
       * Immutable estimated delivery snapshot.
       * --------------------------------------------------------
       *
       * Stores the delivery window that was applicable
       * when this order was created.
       *
       * Future ShippingZone changes must not affect
       * this order's historical delivery estimate.
       * --------------------------------------------------------
       */

      estimatedDelivery: {
        minDays:
          calculation.shippingZone.estimatedDelivery.minDays,

        maxDays:
          calculation.shippingZone.estimatedDelivery.maxDays,
      },

      /*
       * --------------------------------------------------------
       * Immutable shipping policy snapshot.
       * --------------------------------------------------------
       */

      shippingPolicy: shippingPolicySnapshot,

      customerShippingCharge:
        calculation.customerShippingCharge,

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
/*
 * No payment has been completed at order creation time.
 */

paymentStatus: 'unpaid',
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
   let orderConfirmed = false;

/*
 * ========================================================
 * NORMAL COD CONFIRMATION POLICY
 * ========================================================
 *
 * Normal COD has no upfront payment.
 *
 * Confirmation behavior is controlled globally by:
 *
 * storefrontSettings.orderSettings.codConfirmationMode
 *
 * AUTO:
 *   pending → confirmed
 *
 * MANUAL:
 *   remains pending until admin confirmation
 *
 * COD + advance is intentionally excluded here.
 * It must wait for successful advance payment first.
 */

if (
  calculation.paymentMethod === 'COD' &&
  !calculation.codAdvance.required
) {
  const storefrontSettings =
    await getStorefrontSettings();

  const codConfirmationMode =
    storefrontSettings.orderSettings?.codConfirmationMode ??
    'AUTO';

 if (codConfirmationMode === 'AUTO') {
  finalOrder = await confirmOrderWithSession(
    order._id.toString(),
    session,
  );

  orderConfirmed = true;
}
}
    /*
     * ========================================================
     * 9. COMMIT
     * ========================================================
     */

  await session.commitTransaction();

if (orderConfirmed) {
  void triggerShippingAssignmentAfterOrderConfirmation(
    finalOrder._id.toString(),
  );
}

return finalOrder;
  } catch (error) {
    await session.abortTransaction();

    throw error;
  } finally {
    await session.endSession();
  }
};