import { Types } from 'mongoose';

import {
  orderStatusSchema,
  OrderStatus,
  CreateOrderInput,
  UpdateOrderStatusInput,
} from '../validators/order.validators';

import { Order, Payment, User, Cart, Product, ProductVariant, Bundle } from '../models';

import {
  getActiveShippingPolicy,
  calculateFreeDeliveryEligibility,
  createShippingPolicySnapshot,
} from './shipping-policy.service';

import { resolveShippingZone } from './shipping.service';

import { isValidOrderStatusTransition } from '../utils/order.utils';

/*
 * ============================================================
 * HELPERS
 * ============================================================
 */

const validateObjectId = (id: string, fieldName: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error(`INVALID_${fieldName.toUpperCase()}_ID`);
  }
};

const objectId = (id: string) => new Types.ObjectId(id);

/*
 * ============================================================
 * CUSTOMER
 * CREATE ORDER
 * ============================================================
 *
 * Customer controls ONLY:
 *
 * - paymentMethod
 * - shippingAddress
 *
 * Server controls:
 *
 * - cart items
 * - product/variant availability
 * - bundle availability
 * - current prices
 * - stock
 * - subtotal
 * - discount
 * - shipping zone
 * - shipping charge
 * - free delivery
 * - total
 * - payment breakdown
 * - risk snapshot
 * - shipping policy snapshot
 *
 * Stock is decremented inside the same transaction.
 * Cart is cleared inside the same transaction.
 * ============================================================
 */

export const createOrder = async (userId: string, data: CreateOrderInput) => {
  validateObjectId(userId, 'user');

  const session = await Order.startSession();

  try {
    let createdOrder: Awaited<ReturnType<typeof Order.create>>[number] | undefined;

    await session.withTransaction(async () => {
      /*
       * ======================================================
       * 1. FIND CART
       * ======================================================
       */

      const cart = await Cart.findOne({
        user: objectId(userId),
      }).session(session);

      if (!cart) {
        throw new Error('CART_NOT_FOUND');
      }

      if (!cart.items || cart.items.length === 0) {
        throw new Error('CART_IS_EMPTY');
      }

      /*
       * ======================================================
       * 2. RESOLVE SHIPPING ZONE
       * ======================================================
       *
       * Shipping zone is customer-facing destination
       * classification.
       *
       * It does NOT represent courier cost.
       */

      const shippingZone = await resolveShippingZone({
        division: data.shippingAddress.divisionName,
        district: data.shippingAddress.districtName,
        area: data.shippingAddress.areaName ?? '',
      });

      /*
       * ======================================================
       * 3. LOAD ACTIVE SHIPPING POLICY
       * ======================================================
       */

      const shippingPolicy = await getActiveShippingPolicy();

      /*
       * ======================================================
       * 4. BUILD ORDER ITEMS
       * ======================================================
       */

      const orderItems: Array<{
        type: 'PRODUCT' | 'BUNDLE';

        product?: Types.ObjectId;
        variant?: Types.ObjectId;
        bundle?: Types.ObjectId;

        name: string;
        sku: string;
        price: number;
        quantity: number;

        components?: Array<{
          product: Types.ObjectId;
          variant: Types.ObjectId;
          productName: string;
          variantSku: string;
          unitPrice: number;
          quantity: number;
          weight: number;
        }>;
      }> = [];

      let subtotal = 0;

      /*
       * ======================================================
       * 5. PROCESS CART ITEMS
       * ======================================================
       */

      for (const cartItem of cart.items) {
        /*
         * ====================================================
         * PRODUCT
         * ====================================================
         */

        if (cartItem.type === 'PRODUCT') {
          if (!cartItem.product || !cartItem.variant) {
            throw new Error('INVALID_PRODUCT_CART_ITEM');
          }

          const [product, variant] = await Promise.all([
            Product.findById(cartItem.product).session(session),

            ProductVariant.findById(cartItem.variant).session(session),
          ]);

          if (!product) {
            throw new Error('PRODUCT_NOT_FOUND');
          }

          if (!variant) {
            throw new Error('PRODUCT_VARIANT_NOT_FOUND');
          }

          /*
           * Product availability
           */

          if (product.status !== 'active') {
            throw new Error('PRODUCT_NOT_AVAILABLE');
          }

          /*
           * Mongoose/TypeScript currently allows product.name
           * to be nullable/undefined in the inferred type.
           *
           * Runtime model requires name, but this explicit guard
           * keeps the service type-safe.
           */

          if (!product.name) {
            throw new Error('PRODUCT_NAME_NOT_FOUND');
          }

          if (!variant.isActive) {
            throw new Error('PRODUCT_VARIANT_NOT_AVAILABLE');
          }

          /*
           * Variant must belong to product.
           */

          if (variant.product.toString() !== product._id.toString()) {
            throw new Error('VARIANT_PRODUCT_MISMATCH');
          }

          /*
           * Stock validation.
           */

          if (variant.stockQuantity < cartItem.quantity) {
            throw new Error('INSUFFICIENT_STOCK');
          }

          /*
           * Current selling price.
           */

          const sellingPrice = variant.discountPrice ?? variant.price;

          const itemSubtotal = sellingPrice * cartItem.quantity;

          subtotal += itemSubtotal;

          /*
           * Immutable order snapshot.
           */

          orderItems.push({
            type: 'PRODUCT',

            product: product._id,

            variant: variant._id,

            name: product.name,

            sku: variant.sku,

            price: sellingPrice,

            quantity: cartItem.quantity,
          });

          /*
           * Atomic stock decrement.
           *
           * The condition prevents negative stock.
           */

          const stockUpdate = await ProductVariant.updateOne(
            {
              _id: variant._id,

              stockQuantity: {
                $gte: cartItem.quantity,
              },
            },
            {
              $inc: {
                stockQuantity: -cartItem.quantity,
              },
            },
            {
              session,
            },
          );

          if (stockUpdate.modifiedCount !== 1) {
            throw new Error('INSUFFICIENT_STOCK');
          }
        }

        /*
         * ====================================================
         * BUNDLE
         * ====================================================
         */

        if (cartItem.type === 'BUNDLE') {
          if (!cartItem.bundle) {
            throw new Error('INVALID_BUNDLE_CART_ITEM');
          }

          const bundle = await Bundle.findById(cartItem.bundle).session(session);

          if (!bundle) {
            throw new Error('BUNDLE_NOT_FOUND');
          }

          if (bundle.status !== 'active') {
            throw new Error('BUNDLE_NOT_AVAILABLE');
          }

          if (!bundle.name) {
            throw new Error('BUNDLE_NAME_NOT_FOUND');
          }

          if (!bundle.sku) {
            throw new Error('BUNDLE_SKU_NOT_FOUND');
          }

          if (!bundle.items || bundle.items.length === 0) {
            throw new Error('BUNDLE_HAS_NO_COMPONENTS');
          }

          /*
           * Bundle component snapshots.
           */

          const components: Array<{
            product: Types.ObjectId;
            variant: Types.ObjectId;
            productName: string;
            variantSku: string;
            unitPrice: number;
            quantity: number;
            weight: number;
          }> = [];

          /*
           * Validate every bundle component.
           */

          for (const bundleItem of bundle.items) {
            const variant = await ProductVariant.findById(bundleItem.productVariant).session(
              session,
            );

            if (!variant) {
              throw new Error('BUNDLE_COMPONENT_VARIANT_NOT_FOUND');
            }

            if (!variant.isActive) {
              throw new Error('BUNDLE_COMPONENT_NOT_AVAILABLE');
            }

            /*
             * Required stock:
             *
             * Bundle quantity ×
             * Component quantity
             */

            const requiredStock = cartItem.quantity * bundleItem.quantity;

            if (variant.stockQuantity < requiredStock) {
              throw new Error('INSUFFICIENT_BUNDLE_STOCK');
            }

            /*
             * Load parent product.
             */

            const product = await Product.findById(variant.product).session(session);

            if (!product) {
              throw new Error('BUNDLE_COMPONENT_PRODUCT_NOT_FOUND');
            }

            if (product.status !== 'active') {
              throw new Error('BUNDLE_COMPONENT_PRODUCT_NOT_AVAILABLE');
            }

            /*
             * TypeScript safety guard.
             */

            if (!product.name) {
              throw new Error('BUNDLE_COMPONENT_PRODUCT_NAME_NOT_FOUND');
            }

            /*
             * Current component selling price.
             *
             * Stored in snapshot for audit/reference.
             */

            const unitPrice = variant.discountPrice ?? variant.price;

            components.push({
              product: product._id,

              variant: variant._id,

              productName: product.name,

              variantSku: variant.sku,

              unitPrice,

              quantity: bundleItem.quantity,

              weight: variant.weight,
            });

            /*
             * Atomic component stock decrement.
             */

            const stockUpdate = await ProductVariant.updateOne(
              {
                _id: variant._id,

                stockQuantity: {
                  $gte: requiredStock,
                },
              },
              {
                $inc: {
                  stockQuantity: -requiredStock,
                },
              },
              {
                session,
              },
            );

            if (stockUpdate.modifiedCount !== 1) {
              throw new Error('INSUFFICIENT_BUNDLE_STOCK');
            }
          }

          /*
           * Bundle selling price is stored/calculated
           * by Bundle service.
           */

          const itemSubtotal = bundle.sellingPrice * cartItem.quantity;

          subtotal += itemSubtotal;

          /*
           * Immutable bundle order snapshot.
           */

          orderItems.push({
            type: 'BUNDLE',

            bundle: bundle._id,

            name: bundle.name,

            sku: bundle.sku,

            price: bundle.sellingPrice,

            quantity: cartItem.quantity,

            components,
          });
        }
      }

      /*
       * ======================================================
       * 6. DISCOUNT
       * ======================================================
       *
       * Discount module is not implemented yet.
       *
       *
       *
       * discountAmount = 0
       */

      const discountAmount = 0;

      const discountedSubtotal = Math.max(subtotal - discountAmount, 0);

      /*
       * ======================================================
       * 7. FREE DELIVERY
       * ======================================================
       */

      const freeDelivery = await calculateFreeDeliveryEligibility({
        subtotal,

        discountAmount,

        policy: shippingPolicy,
      });

      /*
       * ======================================================
       * 8. CUSTOMER SHIPPING CHARGE
       * ======================================================
       *
       * Standard customer shipping charge
       * comes from ShippingZone.
       *
       * Courier cost is NOT handled here.
       */

      let customerShippingCharge = shippingZone.deliveryCharge;

      if (freeDelivery.eligible) {
        customerShippingCharge = 0;
      }

      /*
       * ======================================================
       * 9. SHIPPING POLICY SNAPSHOT
       * ======================================================
       */

      const shippingPolicySnapshot = await createShippingPolicySnapshot({
        subtotal,

        discountAmount,

        customerShippingCharge,

        policy: shippingPolicy,
      });

      /*
       * ======================================================
       * 10. TOTAL
       * ======================================================
       */

      const totalAmount = discountedSubtotal + customerShippingCharge;

      /*
       * ======================================================
       * 11. PAYMENT BREAKDOWN
       * ======================================================
       */

      let advanceAmount = 0;

      let paidAmount = 0;

      let codAmount = 0;

      if (data.paymentMethod === 'PREPAID') {
        /*
         * Full amount is required through
         * payment gateway.
         *
         * paidAmount remains 0 until gateway
         * confirms successful payment.
         */

        advanceAmount = totalAmount;

        paidAmount = 0;

        codAmount = 0;
      }

      if (data.paymentMethod === 'COD') {
        /*
         * :
         *
         * No advance payment required.
         *
         * Risk module can introduce an advance
         * requirement later.
         */

        advanceAmount = 0;

        paidAmount = 0;

        codAmount = totalAmount;
      }

      /*
       * ======================================================
       * 12. SHIPPING ADDRESS SNAPSHOT
       * ======================================================
       *
       * Validator:
       *
       * divisionId
       * districtId
       * upazilaId
       * areaId
       *
       * Order model:
       *
       * division
       * district
       * upazila
       * area
       *
       * Explicit mapping is therefore required.
       */

      const shippingAddressSnapshot = {
        firstName: data.shippingAddress.firstName,

        lastName: data.shippingAddress.lastName,

        email: data.shippingAddress.email,

        phone: data.shippingAddress.phone,

        division: objectId(data.shippingAddress.divisionId),

        district: objectId(data.shippingAddress.districtId),

        upazila: objectId(data.shippingAddress.upazilaId),

        area: data.shippingAddress.areaId ? objectId(data.shippingAddress.areaId) : undefined,

        divisionName: data.shippingAddress.divisionName,

        districtName: data.shippingAddress.districtName,

        upazilaName: data.shippingAddress.upazilaName,

        areaName: data.shippingAddress.areaName,

        addressLine: data.shippingAddress.addressLine,

        postalCode: data.shippingAddress.postalCode,

        latitude: data.shippingAddress.latitude,

        longitude: data.shippingAddress.longitude,
      };

      /*
       * ======================================================
       * 13. CREATE ORDER
       * ======================================================
       *
       * Risk engine is not connected yet.
       *
       * Temporary snapshot:
       *
       * LOW / 0 / PENDING
       */

      const orders = await Order.create(
        [
          {
            user: objectId(userId),

            items: orderItems,

            shippingAddress: shippingAddressSnapshot,

            shippingZone: shippingZone._id,

            shippingPolicy: shippingPolicySnapshot,

            customerShippingCharge,

            subtotal,

            discountAmount,

            totalAmount,

            paymentMethod: data.paymentMethod,

            advanceAmount,

            paidAmount,

            codAmount,

            risk: {
              level: 'LOW',

              score: 0,

              status: 'PENDING',

              reasons: [],
            },

            status: 'pending',

            trackingHistory: [
              {
                status: 'pending',

                note: 'Order created.',

                timestamp: new Date(),

                updatedBy: objectId(userId),

                source: 'CUSTOMER',
              },
            ],
          },
        ],
        {
          session,
        },
      );

      createdOrder = orders[0];

      /*
       * ======================================================
       * 14. CLEAR CART
       * ======================================================
       */

      cart.set('items', []);

      await cart.save({
        session,
      });
    });

    /*
     * Transaction should always create an order.
     */

    if (!createdOrder) {
      throw new Error('ORDER_CREATION_FAILED');
    }

    return createdOrder;
  } finally {
    await session.endSession();
  }
};

/*
 * ============================================================
 * CUSTOMER
 * GET MY ORDERS
 * ============================================================
 */

export const getMyOrders = async (userId: string, page = 1, limit = 10, status?: string) => {
  validateObjectId(userId, 'user');

  const currentPage = Math.max(1, Number(page) || 1);

  const perPage = Math.min(50, Math.max(1, Number(limit) || 10));

  const skip = (currentPage - 1) * perPage;

  const query: {
    user: Types.ObjectId;
    status?: OrderStatus;
  } = {
    user: objectId(userId),
  };

  if (status) {
    const parsedStatus = orderStatusSchema.safeParse(status);

    if (!parsedStatus.success) {
      throw new Error('INVALID_ORDER_STATUS');
    }

    query.status = parsedStatus.data;
  }

  const [orders, totalOrders] = await Promise.all([
    Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(perPage),

    Order.countDocuments(query),
  ]);

  return {
    orders,

    pagination: {
      page: currentPage,

      limit: perPage,

      totalOrders,

      totalPages: Math.ceil(totalOrders / perPage),
    },
  };
};

/*
 * ============================================================
 * CUSTOMER
 * GET SINGLE ORDER
 * ============================================================
 */

export const getMyOrder = async (userId: string, orderId: string) => {
  validateObjectId(userId, 'user');

  validateObjectId(orderId, 'order');

  const order = await Order.findOne({
    _id: objectId(orderId),

    user: objectId(userId),
  });

  if (!order) {
    throw new Error('ORDER_NOT_FOUND');
  }

  const payment = await Payment.findOne({
    order: order._id,

    user: objectId(userId),
  }).select(
    'amount currency gateway status transactionId gatewayTransactionId initiatedAt paidAt createdAt updatedAt',
  );

  return {
    order,

    payment,
  };
};

/*
 * ============================================================
 * CUSTOMER
 * CANCEL ORDER
 * ============================================================
 *
 * Customer can cancel only pending orders.
 *
 * Because stock was decremented during order creation,
 * cancellation restores the reserved stock.
 * ============================================================
 */

export const cancelMyOrder = async (userId: string, orderId: string) => {
  validateObjectId(userId, 'user');

  validateObjectId(orderId, 'order');

  const session = await Order.startSession();

  try {
    let cancelledOrder: Awaited<ReturnType<typeof Order.findOne>> | null = null;

    await session.withTransaction(async () => {
      const order = await Order.findOne({
        _id: objectId(orderId),

        user: objectId(userId),
      }).session(session);

      if (!order) {
        throw new Error('ORDER_NOT_FOUND');
      }

      if (order.status !== 'pending') {
        throw new Error('ORDER_NOT_CANCELLABLE');
      }

      const payment = await Payment.findOne({
        order: order._id,

        user: objectId(userId),
      }).session(session);

      /*
       * A successfully paid order cannot be
       * cancelled through this customer endpoint.
       */

      if (payment?.status === 'paid') {
        throw new Error('ORDER_NOT_CANCELLABLE');
      }

      /*
       * Restore stock from immutable order snapshot.
       */

      for (const item of order.items) {
        /*
         * PRODUCT
         */

        if (item.type === 'PRODUCT') {
          if (!item.variant) {
            throw new Error('INVALID_PRODUCT_ORDER_ITEM');
          }

          const stockUpdate = await ProductVariant.updateOne(
            {
              _id: item.variant,
            },
            {
              $inc: {
                stockQuantity: item.quantity,
              },
            },
            {
              session,
            },
          );

          if (stockUpdate.matchedCount !== 1) {
            throw new Error('PRODUCT_VARIANT_NOT_FOUND');
          }
        }

        /*
         * BUNDLE
         */

        if (item.type === 'BUNDLE') {
          if (!item.components || item.components.length === 0) {
            throw new Error('INVALID_BUNDLE_ORDER_ITEM');
          }

          for (const component of item.components) {
            const restoreQuantity = component.quantity * item.quantity;

            const stockUpdate = await ProductVariant.updateOne(
              {
                _id: component.variant,
              },
              {
                $inc: {
                  stockQuantity: restoreQuantity,
                },
              },
              {
                session,
              },
            );

            if (stockUpdate.matchedCount !== 1) {
              throw new Error('BUNDLE_COMPONENT_VARIANT_NOT_FOUND');
            }
          }
        }
      }

      /*
       * Cancel order.
       */

      order.status = 'cancelled';

      order.trackingHistory.push({
        status: 'cancelled',

        note: 'Order cancelled by customer.',

        timestamp: new Date(),

        updatedBy: objectId(userId),

        source: 'CUSTOMER',
      });

      await order.save({
        session,
      });

      /*
       * Cancel pending payment.
       */

      if (payment?.status === 'pending') {
        payment.status = 'cancelled';

        await payment.save({
          session,
        });
      }

      cancelledOrder = order;
    });

    if (!cancelledOrder) {
      throw new Error('ORDER_CANCELLATION_FAILED');
    }

    return cancelledOrder;
  } finally {
    await session.endSession();
  }
};

/*
 * ============================================================
 * ADMIN
 * GET ALL ORDERS
 * ============================================================
 */

export const getAllOrders = async (page = 1, limit = 20, status?: string, search?: string) => {
  const currentPage = Math.max(1, Number(page) || 1);

  const perPage = Math.min(50, Math.max(1, Number(limit) || 20));

  const skip = (currentPage - 1) * perPage;

  const query: {
    status?: OrderStatus;

    _id?: Types.ObjectId;

    user?: {
      $in: Types.ObjectId[];
    };
  } = {};

  if (status) {
    const parsedStatus = orderStatusSchema.safeParse(status);

    if (!parsedStatus.success) {
      throw new Error('INVALID_ORDER_STATUS');
    }

    query.status = parsedStatus.data;
  }

  /*
   * Search by:
   *
   * - Order ObjectId
   * - User email
   */

  if (search?.trim()) {
    const searchValue = search.trim();

    if (Types.ObjectId.isValid(searchValue)) {
      query._id = objectId(searchValue);
    } else {
      const users = await User.find({
        email: {
          $regex: searchValue,

          $options: 'i',
        },
      }).select('_id');

      const userIds = users.map((user) => user._id);

      if (userIds.length === 0) {
        return {
          orders: [],

          pagination: {
            page: currentPage,

            limit: perPage,

            totalOrders: 0,

            totalPages: 0,
          },
        };
      }

      query.user = {
        $in: userIds,
      };
    }
  }

  const [orders, totalOrders] = await Promise.all([
    Order.find(query)
      .populate('user', 'firstName lastName email phone')
      .sort({
        createdAt: -1,
      })
      .skip(skip)
      .limit(perPage),

    Order.countDocuments(query),
  ]);

  return {
    orders,

    pagination: {
      page: currentPage,

      limit: perPage,

      totalOrders,

      totalPages: Math.ceil(totalOrders / perPage),
    },
  };
};

/*
 * ============================================================
 * ADMIN
 * GET SINGLE ORDER
 * ============================================================
 */

export const getAdminOrder = async (orderId: string) => {
  validateObjectId(orderId, 'order');

  const order = await Order.findById(objectId(orderId)).populate(
    'user',
    'firstName lastName email phone',
  );

  if (!order) {
    throw new Error('ORDER_NOT_FOUND');
  }

  const payment = await Payment.findOne({
    order: order._id,
  }).select(
    'amount currency gateway status transactionId gatewayTransactionId initiatedAt paidAt createdAt updatedAt',
  );

  return {
    order,

    payment,
  };
};

/*
 * ============================================================
 * ADMIN
 * UPDATE ORDER STATUS
 * ============================================================
 *
 * Shipment owns:
 *
 * - courier
 * - tracking number
 * - shipment status
 *
 * Order service owns only:
 *
 * - order business status
 * - order tracking history
 * ============================================================
 */

export const updateOrderStatus = async (
  orderId: string,
  data: UpdateOrderStatusInput,
  adminUserId?: string,
) => {
  validateObjectId(orderId, 'order');

  if (adminUserId) {
    validateObjectId(adminUserId, 'user');
  }

  const order = await Order.findById(objectId(orderId));

  if (!order) {
    throw new Error('ORDER_NOT_FOUND');
  }

  const currentStatus = order.status as OrderStatus;

  const newStatus = data.status;

  /*
   * No-op.
   */

  if (currentStatus === newStatus) {
    return order;
  }

  /*
   * Payment service owns:
   *
   * pending → confirmed
   */

  if (currentStatus === 'pending' && newStatus === 'confirmed') {
    throw new Error('ORDER_CONFIRMATION_REQUIRES_PAYMENT');
  }

  /*
   * Validate business transition.
   */

  if (!isValidOrderStatusTransition(currentStatus, newStatus)) {
    throw new Error('INVALID_ORDER_STATUS_TRANSITION');
  }

  order.status = newStatus;

  order.trackingHistory.push({
    status: newStatus,

    note: data.note,

    timestamp: new Date(),

    /*
     * updatedBy is optional.
     * Do not assign null.
     */

    ...(adminUserId
      ? {
          updatedBy: objectId(adminUserId),
        }
      : {}),

    source: 'ADMIN',
  });

  await order.save();

  return order;
};

/*
 * ============================================================
 * CUSTOMER
 * GET ORDER TRACKING
 * ============================================================
 *
 * Current :
 * Returns Order-level tracking history.
 *
 * Later:
 *
 * Order
 *   ↓
 * Shipment
 *   ↓
 * Courier Provider
 *
 * will be returned from this endpoint as well.
 * ============================================================
 */

export const getMyOrderTracking = async (userId: string, orderId: string) => {
  validateObjectId(userId, 'user');

  validateObjectId(orderId, 'order');

  const order = await Order.findOne({
    _id: objectId(orderId),

    user: objectId(userId),
  }).select('_id status trackingHistory createdAt updatedAt');

  if (!order) {
    throw new Error('ORDER_NOT_FOUND');
  }

  return {
    orderId: order._id,

    status: order.status,

    trackingHistory: order.trackingHistory,

    createdAt: order.createdAt,

    updatedAt: order.updatedAt,
  };
};
