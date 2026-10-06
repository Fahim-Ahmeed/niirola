import { Types, type ClientSession, type HydratedDocument } from 'mongoose';
import inventoryService from './inventory.service';
import type { OrderDocument } from '../models/order.model';
import { triggerShippingAssignmentAfterOrderConfirmation } from './shipping-assignment-trigger.service';
import {
  orderStatusSchema,
  OrderStatus,
  UpdateOrderStatusInput,
  type AdminOrderQueryInput,
} from '../validators/order.validators';

import { Order, Payment, User, Cart,} from '../models';

import { Shipment } from '../models/shipment.model';

import { isValidOrderStatusTransition } from '../utils/order.utils';

type HydratedOrderDocument = HydratedDocument<OrderDocument>;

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
 * INTERNAL
 * ORDER CONFIRMATION
 * ============================================================
 *
 * This is the SINGLE SOURCE OF TRUTH for:
 *
 * pending → confirmed
 *
 * Confirmation finalizes:
 *
 * 1. Payment validation for digital orders
 * 2. Product stock deduction
 * 3. Bundle component stock deduction
 * 4. Cart item finalization
 * 5. Order status
 * 6. Order tracking history
 *
 * This function accepts an optional MongoDB session so payment
 * completion can atomically confirm the order.
 * ============================================================
 */

const confirmOrderDocument = async (
  order: HydratedOrderDocument | null,
  options: {
    session: ClientSession;
    source: 'SYSTEM' | 'ADMIN';
    updatedBy?: string;
    note?: string;
  },
) => {
  if (!order) {
    throw new Error('ORDER_NOT_FOUND');
  }

  if (order.status !== 'pending') {
    throw new Error('ORDER_NOT_CONFIRMABLE');
  }

  /*
   * ==========================================================
   * 1. VALIDATE PAYMENT
   * ==========================================================
   *
   * COD does not require a Payment document.
   *
   * SSLCOMMERZ / BKASH must have a paid Payment with the
   * matching gateway and full order amount.
   *
   * Payment validation runs inside the same transaction
   * session used for order confirmation.
   * ==========================================================
   */

  if (
    order.paymentMethod === 'SSLCOMMERZ' ||
    order.paymentMethod === 'BKASH'
  ) {
    const expectedGateway =
      order.paymentMethod === 'SSLCOMMERZ'
        ? 'sslcommerz'
        : 'bkash';

    const payment = await Payment.findOne({
      order: order._id,
      status: 'paid',
      gateway: expectedGateway,
    }).session(options.session);

    if (!payment) {
      throw new Error('ORDER_CONFIRMATION_REQUIRES_PAYMENT');
    }

    /*
     * Full online payment must equal the order total.
     */
    if (payment.amount !== order.totalAmount) {
      throw new Error('PAYMENT_AMOUNT_MISMATCH');
    }

    if (payment.currency.toUpperCase() !== 'BDT') {
      throw new Error('PAYMENT_CURRENCY_MISMATCH');
    }
  }

  /*
   * ==========================================================
   * 2. DEDUCT PRODUCT / BUNDLE STOCK
   * ==========================================================
   *
   * Stock is finalized ONLY when the order becomes confirmed.
   *
   * ALL stock mutations must go through InventoryService.
   *
   * InventoryService handles:
   *
   * - Atomic stock deduction
   * - Insufficient stock protection
   * - InventoryTransaction ledger creation
   *
   * The same MongoDB session is passed to every inventory
   * operation so all stock changes remain atomic.
   * ==========================================================
   */

  for (const item of order.items) {
    /*
     * --------------------------------------------------------
     * PRODUCT
     * --------------------------------------------------------
     */

    if (item.type === 'PRODUCT') {
      if (!item.variant) {
        throw new Error('INVALID_PRODUCT_ORDER_ITEM');
      }

      await inventoryService.deductForOrder({
        variantId: item.variant,
        quantity: item.quantity,
        orderId: order._id,
        session: options.session,
        reason: 'Order confirmation stock deduction',
      });
    }

    /*
     * --------------------------------------------------------
     * BUNDLE
     * --------------------------------------------------------
     */

    if (item.type === 'BUNDLE') {
      if (!item.components || item.components.length === 0) {
        throw new Error('INVALID_BUNDLE_ORDER_ITEM');
      }

      for (const component of item.components) {
        const requiredQuantity =
          component.quantity * item.quantity;

        await inventoryService.deductForOrder({
          variantId: component.variant,
          quantity: requiredQuantity,
          orderId: order._id,
          session: options.session,
          reason: 'Bundle order confirmation stock deduction',
        });
      }
    }
  }

  /*
   * ==========================================================
   * 3. FINALIZE CART
   * ==========================================================
   *
   * Only cart items represented by this order are removed.
   *
   * Buy Now remains safe:
   *
   * Buy Now item → removed if present
   * Other cart items → preserved
   * ==========================================================
   */

  const cart = await Cart.findOne({
    user: order.user,
  }).session(options.session);

  if (cart) {
    const orderedProductVariants = new Set<string>();
    const orderedBundles = new Set<string>();

    for (const item of order.items) {
      if (item.type === 'PRODUCT') {
        if (item.product && item.variant) {
          orderedProductVariants.add(
            `${item.product.toString()}:${item.variant.toString()}`,
          );
        }
      }

      if (item.type === 'BUNDLE') {
        if (item.bundle) {
          orderedBundles.add(item.bundle.toString());
        }
      }
    }

    const remainingCartItems = cart.items.filter((cartItem) => {
      if (cartItem.type === 'PRODUCT') {
        const key = `${cartItem.product}:${cartItem.variant}`;

        return !orderedProductVariants.has(key);
      }

      if (cartItem.type === 'BUNDLE') {
        return !orderedBundles.has(String(cartItem.bundle));
      }

      return true;
    });

    cart.items.splice(
      0,
      cart.items.length,
      ...remainingCartItems,
    );

    await cart.save({
      session: options.session,
    });
  }

  /*
   * ==========================================================
   * 4. CONFIRM ORDER
   * ==========================================================
   */

  order.status = 'confirmed';

  order.trackingHistory.push({
    status: 'confirmed',
    note:
      options.note ??
      (order.paymentMethod === 'COD'
        ? 'COD order confirmed.'
        : 'Order confirmed after successful payment.'),
    timestamp: new Date(),
    ...(options.updatedBy
      ? {
          updatedBy: objectId(options.updatedBy),
        }
      : {}),
    source: options.source,
  });

  await order.save({
    session: options.session,
  });

  return order;
};


/*
 * ============================================================
 * INTERNAL
 * LOAD ORDER FOR CONFIRMATION
 * ============================================================
 */

const findOrderForConfirmation = async (
  orderId: string,
  session?: ClientSession,
): Promise<HydratedOrderDocument | null> => {
  validateObjectId(orderId, 'order');

  const query = Order.findById(objectId(orderId));

  if (session) {
    query.session(session);
  }

  return query.exec();
};

/*
 * ============================================================
 * ORDER CONFIRMATION
 * ============================================================
 *
 * Used by admin/manual confirmation flows.
 *
 * pending → confirmed
 *
 * Performs:
 *
 * - payment validation
 * - stock finalization
 * - cart finalization
 * - tracking history
 * ============================================================
 */

export const confirmOrder = async (
  orderId: string,
  adminUserId?: string,
  note?: string,
) => {
  const session = await Order.startSession();

  try {
    const confirmedOrder = await session.withTransaction(async () => {
      const order = await findOrderForConfirmation(orderId, session);

      return confirmOrderDocument(order, {
        session,
        source: 'ADMIN',
        updatedBy: adminUserId,
        note,
      });
    });

    void triggerShippingAssignmentAfterOrderConfirmation(
      confirmedOrder._id.toString(),
    );

    return confirmedOrder;
  } finally {
    await session.endSession();
  }
};

/*
 * ============================================================
 * TRANSACTION-AWARE ORDER CONFIRMATION
 * ============================================================
 *
 * Used by checkout/payment transactions.
 *
 * Payment completion and order confirmation can therefore
 * happen atomically.
 * ============================================================
 */

export const confirmOrderWithSession = async (
  orderId: string,
  session: ClientSession,
  note?: string,
) => {
  const order = await findOrderForConfirmation(orderId, session);

  return confirmOrderDocument(order, {
    session,
    source: 'SYSTEM',
    note,
  });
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
    Order.find(query)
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
 * Pending orders do NOT reserve stock.
 *
 * Therefore cancellation does NOT restore stock.
 *
 * Stock is deducted only when:
 *
 * pending → confirmed
 * ============================================================
 */

export const cancelMyOrder = async (userId: string, orderId: string) => {
  validateObjectId(userId, 'user');
  validateObjectId(orderId, 'order');

  const session = await Order.startSession();

  try {
    let cancelledOrder: HydratedOrderDocument | null = null;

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
       * A paid payment should already have confirmed
       * the order.
       *
       * Do not allow cancellation if an inconsistent
       * state exists.
       */
      if (payment?.status === 'paid') {
        throw new Error('ORDER_NOT_CANCELLABLE');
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

export const getAllOrders = async (queryParams: AdminOrderQueryInput) => {
  const {
    page = 1,
    limit = 20,
    status,
    paymentMethod,
    paymentStatus,
    shipmentStatus,
    search,
  } = queryParams;

  const skip = (page - 1) * limit;

  /*
   * ==========================================================
   * CROSS-COLLECTION FILTER IDS
   * ==========================================================
   */

  let paymentOrderIds: Types.ObjectId[] | undefined;

  let shipmentOrderIds: Types.ObjectId[] | undefined;

  let userIds: Types.ObjectId[] | undefined;

  /*
   * ==========================================================
   * PAYMENT FILTER
   * ==========================================================
   */

  if (paymentStatus) {
    const payments = await Payment.find({
      status: paymentStatus,
    }).select('order');

    paymentOrderIds = payments.map((payment) => payment.order as Types.ObjectId).filter(Boolean);
  }

  /*
   * ==========================================================
   * SHIPMENT FILTER
   * ==========================================================
   */

  if (shipmentStatus) {
    const shipments = await Shipment.find({
      status: shipmentStatus,
    }).select('order');

    shipmentOrderIds = shipments
      .map((shipment) => shipment.order as Types.ObjectId)
      .filter(Boolean);
  }

  /*
   * ==========================================================
   * CUSTOMER SEARCH
   * ==========================================================
   */

  const normalizedSearch = search?.trim();

  if (normalizedSearch) {
    const escapedSearch = normalizedSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const searchRegex = new RegExp(escapedSearch, 'i');

    const users = await User.find({
      $or: [
        {
          name: searchRegex,
        },
        {
          email: searchRegex,
        },
      ],
    }).select('_id');

    userIds = users.map((user) => user._id as Types.ObjectId);
  }

  /*
   * ==========================================================
   * BUILD ORDER QUERY
   * ==========================================================
   */

  const andConditions: Record<string, unknown>[] = [];

  if (status) {
    andConditions.push({
      status,
    });
  }

  if (paymentMethod) {
    andConditions.push({
      paymentMethod,
    });
  }

  /*
   * ==========================================================
   * SEARCH
   * ==========================================================
   */

  if (normalizedSearch) {
    const searchConditions: Record<string, unknown>[] = [];

    /*
     * Direct Order ID search.
     */
    if (Types.ObjectId.isValid(normalizedSearch)) {
      searchConditions.push({
        _id: new Types.ObjectId(normalizedSearch),
      });
    }

    /*
     * Customer search.
     */
    if (userIds && userIds.length > 0) {
      searchConditions.push({
        user: {
          $in: userIds,
        },
      });
    }

    /*
     * Nothing matched.
     */
    if (searchConditions.length === 0) {
      andConditions.push({
        _id: {
          $in: [],
        },
      });
    } else {
      andConditions.push({
        $or: searchConditions,
      });
    }
  }

  /*
   * ==========================================================
   * PAYMENT STATUS FILTER
   * ==========================================================
   */

  if (paymentOrderIds) {
    andConditions.push({
      _id: {
        $in: paymentOrderIds,
      },
    });
  }

  /*
   * ==========================================================
   * SHIPMENT STATUS FILTER
   * ==========================================================
   */

  if (shipmentOrderIds) {
    andConditions.push({
      _id: {
        $in: shipmentOrderIds,
      },
    });
  }

  /*
   * ==========================================================
   * FINAL QUERY
   * ==========================================================
   */

  const orderQuery: Record<string, unknown> =
    andConditions.length === 0
      ? {}
      : {
          $and: andConditions,
        };

  /*
   * ==========================================================
   * FETCH ORDERS
   * ==========================================================
   */

  const [orders, totalOrders] = await Promise.all([
    Order.find(orderQuery)
      .populate('user', 'name email role')
      .sort({
        createdAt: -1,
      })
      .skip(skip)
      .limit(limit),

    Order.countDocuments(orderQuery),
  ]);

  /*
   * ==========================================================
   * FETCH PAYMENT + SHIPMENT
   * ==========================================================
   */

  const orderIds = orders.map((order) => order._id);

  const [payments, shipments] = await Promise.all([
    Payment.find({
      order: {
        $in: orderIds,
      },
    }).select(
      'order amount currency gateway status transactionId gatewayTransactionId initiatedAt paidAt createdAt updatedAt',
    ),

    Shipment.find({
      order: {
        $in: orderIds,
      },
    })
      .populate('courierProvider', 'name code logo supportsCOD supportsTracking priority')
      .select(
        'order courierProvider shippingRate trackingNumber status packageWeight packageCount pickupAt deliveredAt estimatedDeliveryDate courierReference lastSyncedAt failureReason createdAt updatedAt',
      ),
  ]);

  /*
   * ==========================================================
   * BUILD LOOKUP MAPS
   * ==========================================================
   */

  const paymentMap = new Map(payments.map((payment) => [payment.order.toString(), payment]));

  const shipmentMap = new Map(shipments.map((shipment) => [shipment.order.toString(), shipment]));

  /*
   * ==========================================================
   * ADMIN RESPONSE
   * ==========================================================
   */

  const enrichedOrders = orders.map((order) => ({
    order,
    payment: paymentMap.get(order._id.toString()) ?? null,
    shipment: shipmentMap.get(order._id.toString()) ?? null,
  }));

  return {
    orders: enrichedOrders,

    pagination: {
      page,
      limit,
      totalOrders,
      totalPages: Math.ceil(totalOrders / limit),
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

  const objectIdValue = objectId(orderId);

  const order = await Order.findById(objectIdValue).populate('user', 'name email role');

  if (!order) {
    throw new Error('ORDER_NOT_FOUND');
  }

  const [payment, shipment] = await Promise.all([
    Payment.findOne({
      order: order._id,
    }).select(
      'amount currency gateway status transactionId gatewayTransactionId initiatedAt paidAt createdAt updatedAt',
    ),

    Shipment.findOne({
      order: order._id,
    })
      .populate('courierProvider', 'name code logo supportsCOD supportsTracking priority')
      .populate(
        'shippingRate',
        'shippingZone minWeight maxWeight baseCost additionalWeightStep additionalWeightCost codFeePercent',
      )
      .select(
        'order courierProvider shippingRate trackingNumber status packageWeight packageCount pickupAt deliveredAt estimatedDeliveryDate courierReference courierResponse trackingHistory lastSyncedAt failureReason createdAt updatedAt',
      ),
  ]);

  return {
    order,
    payment,
    shipment,
  };
};

/*
 * ============================================================
 * ADMIN
 * UPDATE ORDER STATUS
 * ============================================================
 *
 * Generic admin status update ONLY handles statuses that are
 * genuinely owned by the Order domain.
 *
 * Shipment lifecycle owns:
 *
 * processing → shipped
 * shipped → out_for_delivery
 * out_for_delivery → delivered
 *
 * pending → confirmed also has a dedicated confirmation flow.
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
   * Confirmation must use dedicated flow.
   */
  if (currentStatus === 'pending' && newStatus === 'confirmed') {
    throw new Error('USE_ORDER_CONFIRMATION_FLOW');
  }

  /*
   * Shipment-driven statuses are owned by
   * Shipment lifecycle.
   */
  const shipmentOwnedTransitions = new Set(['shipped', 'out_for_delivery', 'delivered']);

  if (shipmentOwnedTransitions.has(newStatus)) {
    throw new Error('ORDER_STATUS_MANAGED_BY_SHIPMENT');
  }

  /*
   * Validate remaining business transition.
   */
  if (!isValidOrderStatusTransition(currentStatus, newStatus)) {
    throw new Error('INVALID_ORDER_STATUS_TRANSITION');
  }

  order.status = newStatus;

  order.trackingHistory.push({
    status: newStatus,
    note: data.note,
    timestamp: new Date(),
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
 * Order status comes from the Order domain.
 *
 * Tracking number, carrier and estimated delivery date
 * come from the Shipment domain.
 *
 * There is intentionally NO estimatedDeliveryDays field.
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

  const shipment = await Shipment.findOne({
    order: order._id,
  })
    .populate('courierProvider', 'name code')
    .select('trackingNumber status estimatedDeliveryDate courierProvider createdAt updatedAt');

  /*
   * ----------------------------------------------------------
   * COURIER
   * ----------------------------------------------------------
   */

  const courierProvider = shipment?.courierProvider as
    | {
        name?: string;
        code?: string;
      }
    | null
    | undefined;

  /*
   * ----------------------------------------------------------
   * TRACKING RESPONSE
   * ----------------------------------------------------------
   *
   * Delivery date is supplied only when the Shipment has one.
   *
   * No estimatedDeliveryDays is fabricated or derived here.
   * ----------------------------------------------------------
   */

  return {
    orderId: order._id.toString(),

    /*
     * Order domain status.
     */
    status: order.status,

    /*
     * Shipment domain information.
     */
    trackingNumber: shipment?.trackingNumber ?? null,

    carrier: courierProvider?.name ?? null,

    estimatedDeliveryDate: shipment?.estimatedDeliveryDate ?? null,

    /*
     * Order lifecycle history.
     */
    trackingHistory: order.trackingHistory,

    createdAt: order.createdAt,

    updatedAt: order.updatedAt,
  };
};
