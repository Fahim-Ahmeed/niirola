import { Types } from 'mongoose';
import {
  orderStatusSchema,
  OrderStatus,
  UpdateOrderStatusInput,
} from '../validators/order.validators';
import { Order, Payment, User } from '../models';
import { isValidOrderStatusTransition } from '../utils/order.utils';
/*
 * ============================================================
 * CUSTOMER
 * ============================================================
 */

/*
 * Get current user's orders
 *
 * Supports:
 * - pagination
 * - status filter
 */
export const getMyOrders = async (userId: string, page = 1, limit = 10, status?: string) => {
  /*
   * 1. Validate user ID
   */
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  /*
   * 2. Pagination safety
   */
  const currentPage = Math.max(1, Number(page) || 1);

  const perPage = Math.min(50, Math.max(1, Number(limit) || 10));

  const skip = (currentPage - 1) * perPage;

  /*
   * 3. Build query
   */
  const query: {
    user: Types.ObjectId;
    status?: OrderStatus;
  } = {
    user: new Types.ObjectId(userId),
  };

  /*
   * 4. Status filter
   */
  if (status) {
    const parsedStatus = orderStatusSchema.safeParse(status);

    if (!parsedStatus.success) {
      throw new Error('INVALID_ORDER_STATUS');
    }

    query.status = parsedStatus.data;
  }

  /*
   * 5. Get orders + total count
   */
  const [orders, totalOrders] = await Promise.all([
    Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(perPage),

    Order.countDocuments(query),
  ]);

  /*
   * 6. Return result
   */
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
 *
 * Returns:
 * - order
 * - related payment
 */
export const getMyOrder = async (userId: string, orderId: string) => {
  /*
   * 1. Validate user ID
   */
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  /*
   * 2. Validate order ID
   */
  if (!Types.ObjectId.isValid(orderId)) {
    throw new Error('INVALID_ORDER_ID');
  }

  /*
   * 3. Find user's order
   */
  const order = await Order.findOne({
    _id: orderId,
    user: userId,
  });

  if (!order) {
    throw new Error('ORDER_NOT_FOUND');
  }

  /*
   * 4. Find related payment
   */
  const payment = await Payment.findOne({
    order: order._id,
    user: userId,
  }).select(
    'amount currency gateway status transactionId gatewayTransactionId initiatedAt paidAt createdAt updatedAt',
  );

  /*
   * 5. Return order + payment
   */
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
 * Customer can cancel only a pending order.
 *
 * If a pending payment exists for the order,
 * it will also be marked as cancelled.
 */
export const cancelMyOrder = async (userId: string, orderId: string) => {
  /*
   * 1. Validate user ID
   */
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  /*
   * 2. Validate order ID
   */
  if (!Types.ObjectId.isValid(orderId)) {
    throw new Error('INVALID_ORDER_ID');
  }

  /*
   * 3. Find user's order
   */
  const order = await Order.findOne({
    _id: orderId,
    user: userId,
  });

  if (!order) {
    throw new Error('ORDER_NOT_FOUND');
  }

  /*
   * 4. Only pending order can be cancelled
   *
   * Once payment is successfully completed,
   * payment service changes:
   *
   * pending → confirmed
   *
   * Therefore customer cannot cancel
   * confirmed/processing/shipped/delivered order
   * through this endpoint.
   */
  if (order.status !== 'pending') {
    throw new Error('ORDER_NOT_CANCELLABLE');
  }

  /*
   * 5. Check related payment
   */
  const payment = await Payment.findOne({
    order: order._id,
    user: userId,
  });

  /*
   * A paid payment should never exist
   * with a pending order under the current
   * payment transaction flow.
   *
   * Keep this protection anyway.
   */
  if (payment?.status === 'paid') {
    throw new Error('ORDER_NOT_CANCELLABLE');
  }

  /*
   * 6. Cancel order
   */
  order.status = 'cancelled';

  order.trackingHistory.push({
    status: 'cancelled',
    note: 'Order cancelled by customer.',
    timestamp: new Date(),
    updatedBy: new Types.ObjectId(userId),
    source: 'CUSTOMER',
  });

  await order.save();

  /*
   * 7. Cancel pending payment
   *
   * Failed/cancelled payments are already
   * in their final state, so no change is needed.
   */
  if (payment?.status === 'pending') {
    payment.status = 'cancelled';

    await payment.save();
  }

  /*
   * 8. Return updated order
   */
  return order;
};

/*
 * ============================================================
 * ADMIN
 * GET ALL ORDERS
 * ============================================================
 *
 * Supports:
 * - pagination
 * - status filter
 * - order ID search
 * - customer email search
 */
export const getAllOrders = async (page = 1, limit = 20, status?: string, search?: string) => {
  /*
   * 1. Pagination safety
   */
  const currentPage = Math.max(1, Number(page) || 1);

  const perPage = Math.min(50, Math.max(1, Number(limit) || 20));

  const skip = (currentPage - 1) * perPage;

  /*
   * 2. Build query
   */
  const query: {
    status?: OrderStatus;
    _id?: Types.ObjectId;
    user?: Types.ObjectId | { $in: Types.ObjectId[] };
  } = {};

  /*
   * 3. Status filter
   */
  if (status) {
    const parsedStatus = orderStatusSchema.safeParse(status);

    if (!parsedStatus.success) {
      throw new Error('INVALID_ORDER_STATUS');
    }

    query.status = parsedStatus.data;
  }

  /*
   * 4. Search
   *
   * Supported:
   * - exact Order ID
   * - customer email
   */
  if (search?.trim()) {
    const searchValue = search.trim();

    /*
     * Exact Order ID
     */
    if (Types.ObjectId.isValid(searchValue)) {
      query._id = new Types.ObjectId(searchValue);
    } else {
      /*
       * Customer email search
       */
      const users = await User.find({
        email: {
          $regex: searchValue,
          $options: 'i',
        },
      }).select('_id');

      const userIds = users.map((user) => user._id);

      /*
       * No matching customer
       */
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

  /*
   * 5. Get orders + total count
   */
  const [orders, totalOrders] = await Promise.all([
    Order.find(query)
      .populate('user', 'firstName lastName email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(perPage),

    Order.countDocuments(query),
  ]);

  /*
   * 6. Return result
   */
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
 *
 * Returns:
 * - order
 * - customer information
 * - payment information
 */
export const getAdminOrder = async (orderId: string) => {
  /*
   * 1. Validate order ID
   */
  if (!Types.ObjectId.isValid(orderId)) {
    throw new Error('INVALID_ORDER_ID');
  }

  /*
   * 2. Find order
   */
  const order = await Order.findById(orderId).populate('user', 'firstName lastName email phone');

  if (!order) {
    throw new Error('ORDER_NOT_FOUND');
  }

  /*
   * 3. Find related payment
   */
  const payment = await Payment.findOne({
    order: order._id,
  }).select(
    'amount currency gateway status transactionId gatewayTransactionId initiatedAt paidAt createdAt updatedAt',
  );

  /*
   * 4. Return order + payment
   */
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
 * Allowed flow:
 *
 * pending
 *    ↓
 * confirmed
 *    ↓
 * processing
 *    ↓
 * shipped
 *    ↓
 * delivered
 *
 * Payment service is responsible for:
 *
 * pending → confirmed
 *
 * Admin cannot manually confirm
 * a pending order.
 */
/*
 * ============================================================
 * ADMIN
 * UPDATE ORDER STATUS
 * ============================================================
 */

export const updateOrderStatus = async (
  orderId: string,
  data: UpdateOrderStatusInput,
  adminUserId?: string,
) => {
  /* * 1. Validate order ID */ if (!Types.ObjectId.isValid(orderId)) {
    throw new Error('INVALID_ORDER_ID');
  }
  /* * 2. Validate admin user ID if provided */ if (
    adminUserId &&
    !Types.ObjectId.isValid(adminUserId)
  ) {
    throw new Error('INVALID_USER_ID');
  }
  /* * 3. Find order */ const order = await Order.findById(orderId);
  if (!order) {
    throw new Error('ORDER_NOT_FOUND');
  }
  /* * 4. Current + requested status */ const currentStatus = order.status as OrderStatus;
  const newStatus = data.status;
  /* * 5. No-op update * * If the requested status is already the current * status, simply return the order. */ if (
    currentStatus === newStatus
  ) {
    return order;
  }
  /* * 6. Pending → confirmed is handled * by successful payment. * * Admin cannot manually confirm * an unpaid pending order. */ if (
    currentStatus === 'pending' &&
    newStatus === 'confirmed'
  ) {
    throw new Error('ORDER_CONFIRMATION_REQUIRES_PAYMENT');
  }
  /* * 7. Validate status transition */ if (
    !isValidOrderStatusTransition(currentStatus, newStatus)
  ) {
    throw new Error('INVALID_ORDER_STATUS_TRANSITION');
  }
  /* * 8. Shipping validation * * Tracking number and carrier are required * ONLY when the order becomes shipped. * * They are NOT required for: * * confirmed → processing * shipped → out_for_delivery * out_for_delivery → delivered */ if (
    newStatus === 'shipped'
  ) {
    /* * Tracking number */ if (!data.trackingNumber && !order.trackingNumber) {
      throw new Error('TRACKING_NUMBER_REQUIRED');
    }
    /* * Carrier */ if (!data.carrier && !order.carrier) {
      throw new Error('DELIVERY_CARRIER_REQUIRED');
    }
  }
  /* * 9. Update tracking number * * Only update when a new value is provided. */ if (
    data.trackingNumber
  ) {
    order.trackingNumber = data.trackingNumber;
  }
  /* * 10. Update carrier * * Only update when a new value is provided. */ if (data.carrier) {
    order.carrier = data.carrier;
  }
  /* * 11. Update estimated delivery date */ if (data.estimatedDeliveryDate) {
    order.estimatedDeliveryDate = new Date(data.estimatedDeliveryDate);
  }
  /* * 12. Update current status */ order.status = newStatus;
  /* * 13. Add tracking history */ order.trackingHistory.push({
    status: newStatus,
    note: data.note,
    timestamp: new Date(),
    updatedBy: adminUserId ? new Types.ObjectId(adminUserId) : null,
    source: 'ADMIN',
  });
  /* * 14. Save */ await order.save();
  /* * 15. Return updated order */ return order;
};
/*
 * ============================================================
 * CUSTOMER
 * GET ORDER TRACKING
 * ============================================================
 */

export const getMyOrderTracking = async (userId: string, orderId: string) => {
  /*
   * 1. Validate user ID
   */
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  /*
   * 2. Validate order ID
   */
  if (!Types.ObjectId.isValid(orderId)) {
    throw new Error('INVALID_ORDER_ID');
  }

  /*
   * 3. Find user's order
   */
  const order = await Order.findOne({
    _id: orderId,
    user: userId,
  }).select(
    '_id status trackingNumber carrier estimatedDeliveryDate estimatedDeliveryDays trackingHistory createdAt updatedAt',
  );

  if (!order) {
    throw new Error('ORDER_NOT_FOUND');
  }

  /*
   * 4. Return tracking information
   */
  return {
    orderId: order._id,

    status: order.status,

    trackingNumber: order.trackingNumber,

    carrier: order.carrier,

    estimatedDeliveryDate: order.estimatedDeliveryDate,

    estimatedDeliveryDays: order.estimatedDeliveryDays,

    trackingHistory: order.trackingHistory,

    createdAt: order.createdAt,

    updatedAt: order.updatedAt,
  };
};
