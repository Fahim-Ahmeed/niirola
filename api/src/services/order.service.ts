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

import { Order, Payment, User, Cart, } from '../models';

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
   * Payment validation depends on the order payment flow.
   *
   * NORMAL COD
   *   → No Payment document is required.
   *
   * COD ADVANCE
   *   → Requires a paid COD_ADVANCE Payment.
   *   → Payment amount must equal order.advanceAmount.
   *
   * FULL ONLINE PAYMENT
   *   → Requires a paid FULL_PAYMENT Payment.
   *   → Payment amount must equal order.totalAmount.
   *
   * Payment validation runs inside the same transaction
   * session used for order confirmation.
   * ==========================================================
   */

  if (order.paymentMethod === 'COD') {
    /*
     * --------------------------------------------------------
     * NORMAL COD
     * --------------------------------------------------------
     *
     * No advance payment means no Payment document is
     * required for confirmation.
     */

    if (order.advanceAmount > 0) {
      /*
       * ------------------------------------------------------
       * COD ADVANCE
       * ------------------------------------------------------
       */

      const payment = await Payment.findOne({
        order: order._id,
        status: 'paid',
      }).session(options.session);

      if (!payment) {
        throw new Error('ORDER_CONFIRMATION_REQUIRES_PAYMENT');
      }

      /*
       * COD advance must use the COD_ADVANCE payment type.
       */
      if (payment.paymentType !== 'COD_ADVANCE') {
        throw new Error('INVALID_PAYMENT_TYPE');
      }

      /*
       * Advance payment must equal the configured
       * order advance amount.
       */
      if (payment.amount !== order.advanceAmount) {
        throw new Error('PAYMENT_AMOUNT_MISMATCH');
      }

      if (payment.currency.toUpperCase() !== 'BDT') {
        throw new Error('PAYMENT_CURRENCY_MISMATCH');
      }
    }
  } else {
    /*
     * --------------------------------------------------------
     * FULL ONLINE PAYMENT
     * --------------------------------------------------------
     */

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
     * Online payment must be a FULL_PAYMENT transaction.
     */
    if (payment.paymentType !== 'FULL_PAYMENT') {
      throw new Error('INVALID_PAYMENT_TYPE');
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
  performedBy: options.updatedBy,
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

        await inventoryService.deductForOrder({ variantId: component.variant, quantity: requiredQuantity, orderId: order._id, session: options.session, performedBy: options.updatedBy, reason: 'Bundle order confirmation stock deduction', });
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
export const cancelAdminOrder = async (
  orderId: string,
  adminUserId: string,
  note?: string,
) => {
  validateObjectId(orderId, 'order');
  validateObjectId(adminUserId, 'admin user');

  const session = await Order.startSession();

  try {
    const cancelledOrder = await session.withTransaction(async () => {
      const order = await Order.findById(orderId).session(session);

      if (!order) {
        throw new Error('ORDER_NOT_FOUND');
      }

      if (order.status === 'cancelled') {
        throw new Error('ORDER_ALREADY_CANCELLED');
      }

      /*
       * Only pending and confirmed orders can be
       * cancelled directly from Admin Order Management.
       */
      if (
        order.status !== 'pending' &&
        order.status !== 'confirmed'
      ) {
        throw new Error('ORDER_NOT_CANCELLABLE');
      }

      /*
       * Pending orders have not deducted inventory.
       * Therefore, no stock restoration is required.
       */
      if (order.status === 'confirmed') {
        /*
         * A confirmed order may already have a shipment.
         *
         * Do not restore inventory while an active shipment
         * exists. Shipment lifecycle must be resolved first.
         */
        const shipment = await Shipment.findOne({
          order: order._id,
        }).session(session);

        if (
          shipment &&
          !['cancelled', 'failed', 'returned'].includes(
            shipment.status,
          )
        ) {
          throw new Error('ORDER_HAS_ACTIVE_SHIPMENT');
        }

        /*
         * Restore inventory for confirmed PRODUCT items.
         */
        for (const item of order.items) {
          if (item.type === 'PRODUCT') {
            if (!item.variant) {
              throw new Error('INVALID_PRODUCT_ORDER_ITEM');
            }

            await inventoryService.restoreForOrder({ variantId: item.variant, quantity: item.quantity, orderId: order._id, session, performedBy: adminUserId, reason: 'Admin cancelled confirmed order', note, });
          }

          /*
           * Restore inventory for BUNDLE components.
           *
           * Required quantity:
           * component.quantity × orderItem.quantity
           */
          if (item.type === 'BUNDLE') {
            if (
              !item.components ||
              item.components.length === 0
            ) {
              throw new Error('INVALID_BUNDLE_ORDER_ITEM');
            }

            for (const component of item.components) {
              const restoreQuantity =
                component.quantity * item.quantity;

              await inventoryService.restoreForOrder({ variantId: component.variant, quantity: restoreQuantity, orderId: order._id, session, performedBy: adminUserId, reason: 'Admin cancelled confirmed bundle order', note, });
            }
          }
        }
      }

      order.status = 'cancelled';

      order.trackingHistory.push({
        status: 'cancelled',
        source: 'ADMIN',
        note: note ?? 'Order cancelled by admin.',
        customerVisible: true,
        timestamp: new Date(),
        updatedBy: objectId(adminUserId),
      });

      await order.save({ session });

      return order;
    });

    return cancelledOrder;
  } finally {
    await session.endSession();
  }
};

export const addAdminOrderNote = async (
  orderId: string,
  adminUserId: string,
  note: string,
) => {
  validateObjectId(orderId, 'order');
  validateObjectId(adminUserId, 'admin user');

  const trimmedNote = note.trim();

  if (!trimmedNote) {
    throw new Error('ORDER_NOTE_REQUIRED');
  }

  const order = await Order.findById(orderId);

  if (!order) {
    throw new Error('ORDER_NOT_FOUND');
  }

  order.trackingHistory.push({
    status: order.status,
    source: 'ADMIN',
    note: trimmedNote,
    customerVisible: false,
    timestamp: new Date(),
    updatedBy: objectId(adminUserId),
  });

  await order.save();

  return order;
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

export const getAllOrders = async (
  queryParams: AdminOrderQueryInput,
) => {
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

  let shipmentOrderIds: Types.ObjectId[] | undefined;
  let userIds: Types.ObjectId[] | undefined;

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
 * SEARCH NORMALIZATION
 * ==========================================================
 *
 * Supports:
 * - #NR-20261007-000001
 * - NR-20261007-000001
 * - 20261007-000001
 * - 20261007000001
 * - 000001
 *
 * Also supports customer name/email/phone and
 * shipping phone search.
 * ==========================================================
 */

const normalizedSearch = search
  ?.trim()
  .replace(/^#/, '')
  .trim();

let searchRegex: RegExp | undefined;

if (normalizedSearch) {
  /*
   * --------------------------------------------------------
   * SAFE REGEX
   * --------------------------------------------------------
   */

  const escapedSearch = normalizedSearch.replace(
    /[.*+?^${}()|[\]\\]/g,
    '\\$&',
  );

  searchRegex = new RegExp(escapedSearch, 'i');

  /*
   * --------------------------------------------------------
   * CUSTOMER SEARCH
   * --------------------------------------------------------
   *
   * Searches:
   * - name
   * - email
   * - phone
   * --------------------------------------------------------
   */

  const users = await User.find({
    $or: [
      {
        name: searchRegex,
      },
      {
        email: searchRegex,
      },
      {
        phone: searchRegex,
      },
    ],
  }).select('_id');

  userIds = users.map(
    (user) => user._id as Types.ObjectId,
  );
}

/*
 * ==========================================================
 * BUILD ORDER QUERY
 * ==========================================================
 */

const andConditions: Record<string, unknown>[] = [];

/*
 * ==========================================================
 * ORDER STATUS FILTER
 * ==========================================================
 */

if (status) {
  andConditions.push({
    status,
  });
}

/*
 * ==========================================================
 * PAYMENT METHOD FILTER
 * ==========================================================
 */

if (paymentMethod) {
  andConditions.push({
    paymentMethod,
  });
}

/*
 * ==========================================================
 * PAYMENT STATUS FILTER
 * ==========================================================
 *
 * IMPORTANT:
 * Admin payment-status filter uses Order.paymentStatus,
 * not Payment.status.
 * ==========================================================
 */

if (paymentStatus) {
  andConditions.push({
    paymentStatus,
  });
}

/*
 * ==========================================================
 * SEARCH
 * ==========================================================
 *
 * Supports:
 *
 * 1. Full Mongo ObjectId
 *    68f123456789abcdef123456
 *
 * 2. Full Order Number
 *    NR-20261007-000001
 *
 * 3. Order Number without "#"
 *    #NR-20261007-000001
 *
 * 4. Order Number without "NR-"
 *    20261007-000001
 *
 * 5. Order Number without separators
 *    20261007000001
 *
 * 6. Sequence
 *    000001
 *
 * 7. Customer name
 *
 * 8. Customer email
 *
 * 9. Customer account phone
 *
 * 10. Order shipping phone
 * ==========================================================
 */

if (normalizedSearch && searchRegex) {
  const searchConditions: Record<string, unknown>[] = [];

  /*
   * --------------------------------------------------------
   * 1. FULL MONGO OBJECT ID
   * --------------------------------------------------------
   */

  if (Types.ObjectId.isValid(normalizedSearch)) {
    searchConditions.push({
      _id: new Types.ObjectId(normalizedSearch),
    });
  }

  /*
   * --------------------------------------------------------
   * 2. NORMAL ORDER NUMBER SEARCH
   * --------------------------------------------------------
   *
   * Example:
   * NR-20261007-000001
   */

  searchConditions.push({
    orderNumber: searchRegex,
  });

  /*
   * --------------------------------------------------------
   * 3. NORMALIZED ORDER NUMBER SEARCH
   * --------------------------------------------------------
   *
   * Convert:
   *
   * NR-20261007-000001
   *        ↓
   * 20261007000001
   *
   * 20261007-000001
   *        ↓
   * 20261007000001
   *
   * 20261007000001
   *        ↓
   * 20261007000001
   *
   * This allows users to search with or without
   * the NR- prefix and hyphen.
   * --------------------------------------------------------
   */

  const normalizedOrderSearch = normalizedSearch
    .replace(/^NR-/i, '')
    .replace(/-/g, '');

  if (normalizedOrderSearch) {
    const escapedNormalizedOrderSearch =
      normalizedOrderSearch.replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&',
      );

    /*
     * MongoDB expression:
     *
     * Remove "NR-" and "-" from stored orderNumber,
     * then perform case-insensitive regex matching.
     *
     * Example stored:
     * NR-20261007-000001
     *
     * becomes:
     * 20261007000001
     */

    searchConditions.push({
      $expr: {
        $regexMatch: {
          input: {
            $replaceAll: {
              input: {
                $replaceAll: {
                  input: '$orderNumber',
                  find: '-',
                  replacement: '',
                },
              },
              find: 'NR',
              replacement: '',
            },
          },
          regex: escapedNormalizedOrderSearch,
          options: 'i',
        },
      },
    });
  }

  /*
   * --------------------------------------------------------
   * 4. CUSTOMER ACCOUNT SEARCH
   * --------------------------------------------------------
   */

  if (userIds && userIds.length > 0) {
    searchConditions.push({
      user: {
        $in: userIds,
      },
    });
  }

  /*
   * --------------------------------------------------------
   * 5. ORDER SHIPPING PHONE SEARCH
   * --------------------------------------------------------
   *
   * Order contains immutable shipping-address snapshot.
   * Therefore search directly inside the order.
   * --------------------------------------------------------
   */

  searchConditions.push({
    'shippingAddress.phone': searchRegex,
  });

  /*
   * --------------------------------------------------------
   * FINAL SEARCH CONDITION
   * --------------------------------------------------------
   */

  andConditions.push({
    $or: searchConditions,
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
      .populate('user', 'name email phone role')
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
      .populate(
        'courierProvider',
        'name code logo supportsCOD supportsTracking priority',
      )
      .select(
        'order courierProvider shippingRate trackingNumber status packageWeight packageCount pickupAt deliveredAt estimatedDeliveryDate courierReference lastSyncedAt failureReason createdAt updatedAt',
      ),
  ]);

  /*
   * ==========================================================
   * BUILD LOOKUP MAPS
   * ==========================================================
   */

  const paymentMap = new Map(
    payments.map((payment) => [
      payment.order.toString(),
      payment,
    ]),
  );

  const shipmentMap = new Map(
    shipments.map((shipment) => [
      shipment.order.toString(),
      shipment,
    ]),
  );

  /*
   * ==========================================================
   * ADMIN RESPONSE
   * ==========================================================
   */

  const enrichedOrders = orders.map((order) => ({
    order,

    payment:
      paymentMap.get(order._id.toString()) ?? null,

    shipment:
      shipmentMap.get(order._id.toString()) ?? null,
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

const order = await Order.findById(objectIdValue)
  .populate('user', 'name email role')
  .populate('trackingHistory.updatedBy', 'name email role');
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
  }).select('_id orderNumber status trackingHistory createdAt updatedAt');

  if (!order) {
    throw new Error('ORDER_NOT_FOUND');
  }

  const shipment = await Shipment.findOne({
    order: order._id,
  })
    .populate('courierProvider', 'name code')
    .select(
      'trackingNumber status estimatedDeliveryDate courierProvider createdAt updatedAt',
    );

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
   * CUSTOMER-VISIBLE TRACKING HISTORY
   * ----------------------------------------------------------
   *
   * Admin internal notes are stored with:
   * customerVisible: false
   *
   * Legacy tracking entries without customerVisible remain
   * visible for backward compatibility.
   * ----------------------------------------------------------
   */

  const customerTrackingHistory = order.trackingHistory.filter(
    (entry) => entry.customerVisible !== false,
  );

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
    orderNumber: order.orderNumber,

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
     * Customer-visible order lifecycle history only.
     */
    trackingHistory: customerTrackingHistory,

    createdAt: order.createdAt,

    updatedAt: order.updatedAt,
  };
};
/*
 * ============================================================
 * ADMIN
 * RESOLVE ORDER WITH RETURNED / CANCELLED SHIPMENT
 * ============================================================
 *
 * Courier reported the shipment as returned or cancelled, but
 * the Order is still processing/shipped/out_for_delivery.
 *
 * Admin confirms (after receiving the parcel back / confirming
 * the courier cancelled it):
 *
 *   - stock is restored
 *   - order becomes cancelled
 *
 * Refunds are NOT handled here. refundRequired tells the admin
 * that money was already collected online.
 * ============================================================
 */

export const resolveUndeliveredShipmentOrder = async (
  orderId: string,
  adminUserId: string,
  note?: string,
) => {
  validateObjectId(orderId, 'order');
  validateObjectId(adminUserId, 'admin user');

  const session = await Order.startSession();

  try {
    let resolvedOrder: HydratedOrderDocument | null = null;

    await session.withTransaction(async () => {
      const order = await Order.findById(orderId).session(session);

      if (!order) {
        throw new Error('ORDER_NOT_FOUND');
      }

      if (order.status === 'cancelled') {
        throw new Error('ORDER_ALREADY_CANCELLED');
      }

      if (
        order.status !== 'processing' &&
        order.status !== 'shipped' &&
        order.status !== 'out_for_delivery'
      ) {
        throw new Error('ORDER_NOT_RESOLVABLE');
      }

      const shipment = await Shipment.findOne({
        order: order._id,
      }).session(session);

      if (!shipment || !['returned', 'cancelled'].includes(shipment.status)) {
        throw new Error('SHIPMENT_NOT_RETURNED_OR_CANCELLED');
      }

      for (const item of order.items) {
        if (item.type === 'PRODUCT') {
          if (!item.variant) {
            throw new Error('INVALID_PRODUCT_ORDER_ITEM');
          }

          await inventoryService.restoreForOrder({
            variantId: item.variant,
            quantity: item.quantity,
            orderId: order._id,
            session,
            performedBy: adminUserId,
            reason: `Shipment ${shipment.status}: stock restored`,
            note,
          });
        }

        if (item.type === 'BUNDLE') {
          if (!item.components || item.components.length === 0) {
            throw new Error('INVALID_BUNDLE_ORDER_ITEM');
          }

          for (const component of item.components) {
            await inventoryService.restoreForOrder({
              variantId: component.variant,
              quantity: component.quantity * item.quantity,
              orderId: order._id,
              session,
              performedBy: adminUserId,
              reason: `Shipment ${shipment.status}: bundle stock restored`,
              note,
            });
          }
        }
      }

      order.status = 'cancelled';

      order.trackingHistory.push({
        status: 'cancelled',
        source: 'ADMIN',
        note: note ?? `Order cancelled after courier shipment was ${shipment.status}.`,
        customerVisible: true,
        timestamp: new Date(),
        updatedBy: objectId(adminUserId),
      });

      await order.save({ session });

      resolvedOrder = order;
    });

    if (!resolvedOrder) {
      throw new Error('ORDER_RESOLUTION_FAILED');
    }

    const finalOrder = resolvedOrder as HydratedOrderDocument;

    return {
      order: finalOrder,
      refundRequired: finalOrder.paidAmount > 0,
    };
  } finally {
    await session.endSession();
  }
};