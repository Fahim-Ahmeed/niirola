import { Types } from 'mongoose';

import { Order } from '../models/order.model';
import { Payment } from '../models/payment.model';
import { User } from '../models/user.model';

import type {
  AdminPaymentGateway,
  AdminPaymentListItem,
  AdminPaymentSortBy,
  AdminPaymentSortOrder,
  AdminPaymentStatus,
  AdminPaymentType,
} from '../types/admin-payment.types';

interface GetAdminPaymentsParams {
  page: number;
  limit: number;
  search?: string;
  status?: AdminPaymentStatus;
  paymentType?: AdminPaymentType;
  gateway?: AdminPaymentGateway;
  dateFrom?: string;
  dateTo?: string;
  minAmount?: number;
  maxAmount?: number;
  sortBy: AdminPaymentSortBy;
  sortOrder: AdminPaymentSortOrder;
}

class AdminPaymentService {
  /**
   * --------------------------------------------------------
   * LIST PAYMENTS
   * --------------------------------------------------------
   *
   * Search can match:
   * - transactionId
   * - gatewayTransactionId
   * - orderNumber
   * - customer name
   * - customer email
   * - shipping phone
   *
   * Payment itself does not contain customer/order search
   * fields, so related IDs are resolved first.
   */
  async getPayments({
    page,
    limit,
    search,
    status,
    paymentType,
    gateway,
    dateFrom,
    dateTo,
    minAmount,
    maxAmount,
    sortBy,
    sortOrder,
  }: GetAdminPaymentsParams) {
    const filter: Record<string, unknown> = {};

    /*
     * ------------------------------------------------------
     * DIRECT PAYMENT FILTERS
     * ------------------------------------------------------
     */

    if (status) {
      filter.status = status;
    }

    if (paymentType) {
      filter.paymentType = paymentType;
    }

    if (gateway) {
      filter.gateway = gateway;
    }

    /*
     * ------------------------------------------------------
     * AMOUNT FILTER
     * ------------------------------------------------------
     */

    if (minAmount !== undefined || maxAmount !== undefined) {
      const amountFilter: Record<string, number> = {};

      if (minAmount !== undefined) {
        amountFilter.$gte = minAmount;
      }

      if (maxAmount !== undefined) {
        amountFilter.$lte = maxAmount;
      }

      filter.amount = amountFilter;
    }

    /*
     * ------------------------------------------------------
     * DATE FILTER
     * ------------------------------------------------------
     *
     * createdAt is used for payment list date filtering.
     */

    if (dateFrom || dateTo) {
      const createdAt: Record<string, Date> = {};

      if (dateFrom) {
        const from = new Date(dateFrom);

        if (Number.isNaN(from.getTime())) {
          throw new Error('INVALID_DATE_FROM');
        }

        createdAt.$gte = from;
      }

      if (dateTo) {
        const to = new Date(dateTo);

        if (Number.isNaN(to.getTime())) {
          throw new Error('INVALID_DATE_TO');
        }

        /*
         * If frontend sends YYYY-MM-DD, include the whole day.
         */
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateTo)) {
          to.setUTCHours(23, 59, 59, 999);
        }

        createdAt.$lte = to;
      }

      filter.createdAt = createdAt;
    }

    /*
     * ------------------------------------------------------
     * SEARCH
     * ------------------------------------------------------
     */

    if (search) {
      const searchRegex = new RegExp(this.escapeRegex(search), 'i');

      const [matchingOrders, matchingUsers] = await Promise.all([
        Order.find({
          $or: [
            { orderNumber: searchRegex },
            { 'shippingAddress.phone': searchRegex },
          ],
        })
          .select('_id')
          .lean(),

        User.find({
          $or: [
            { name: searchRegex },
            { email: searchRegex },
          ],
        })
          .select('_id')
          .lean(),
      ]);

      const orderIds = matchingOrders.map((order) => order._id);
      const userIds = matchingUsers.map((user) => user._id);

      /*
       * Payment direct search fields + related order/user IDs.
       */
      const searchConditions: Record<string, unknown>[] = [
        {
          transactionId: searchRegex,
        },
        {
          gatewayTransactionId: searchRegex,
        },
      ];

      if (orderIds.length > 0) {
        searchConditions.push({
          order: {
            $in: orderIds,
          },
        });
      }

      if (userIds.length > 0) {
        searchConditions.push({
          user: {
            $in: userIds,
          },
        });
      }

      filter.$or = searchConditions;
    }

    /*
     * ------------------------------------------------------
     * PAGINATION + SORT
     * ------------------------------------------------------
     */

    const skip = (page - 1) * limit;

    const sortDirection = sortOrder === 'asc' ? 1 : -1;

    const sort = {
      [sortBy]: sortDirection,
    } as Record<string, 1 | -1>;

    /*
     * ------------------------------------------------------
     * QUERY
     * ------------------------------------------------------
     */

    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .populate<{
          order: {
            _id: Types.ObjectId;
            orderNumber: string;
            paymentMethod: string;
            paymentStatus: string;
            totalAmount: number;
            paidAmount: number;
            codAmount: number;
            status: string;
            shippingAddress?: {
              phone?: string;
            };
          } | null;
        }>(
          'order',
          '_id orderNumber paymentMethod paymentStatus totalAmount paidAmount codAmount status shippingAddress.phone',
        )
        .populate<{
          user: {
            _id: Types.ObjectId;
            name: string;
            email: string;
          } | null;
        }>('user', '_id name email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),

      Payment.countDocuments(filter),
    ]);

    /*
     * ------------------------------------------------------
     * RESPONSE MAPPING
     * ------------------------------------------------------
     */

    const items: AdminPaymentListItem[] = payments
      .filter((payment) => payment.order && payment.user)
      .map((payment) => ({
        _id: payment._id.toString(),

        transactionId: payment.transactionId ?? undefined,

        gatewayTransactionId:
          payment.gatewayTransactionId ?? undefined,

        status: payment.status,

        paymentType: payment.paymentType,

        gateway: payment.gateway,

        amount: payment.amount,

        currency: payment.currency,

        initiatedAt: payment.initiatedAt.toISOString(),

        paidAt: payment.paidAt
          ? payment.paidAt.toISOString()
          : undefined,

        order: {
          _id: payment.order!._id.toString(),
          orderNumber: payment.order!.orderNumber,
          paymentMethod: payment.order!.paymentMethod,
          paymentStatus: payment.order!.paymentStatus,
          totalAmount: payment.order!.totalAmount,
          paidAmount: payment.order!.paidAmount,
          codAmount: payment.order!.codAmount,
          status: payment.order!.status,
        },

        customer: {
          _id: payment.user!._id.toString(),
          name: payment.user!.name,
          email: payment.user!.email,
          phone: payment.order!.shippingAddress?.phone ?? '',
        },
      }));

    return {
      items,
      pagination: {
        page,
        limit,
        totalItems: total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * --------------------------------------------------------
   * PAYMENT DETAIL
   * --------------------------------------------------------
   */
  async getPaymentById(paymentId: string) {
    if (!Types.ObjectId.isValid(paymentId)) {
      throw new Error('INVALID_PAYMENT_ID');
    }

    const payment = await Payment.findById(paymentId)
      .populate<{
        order: {
          _id: Types.ObjectId;
          orderNumber: string;
          paymentMethod: string;
          paymentStatus: string;
          totalAmount: number;
          paidAmount: number;
          codAmount: number;
          status: string;
          shippingAddress?: {
            phone?: string;
          };
        } | null;
      }>(
        'order',
        '_id orderNumber paymentMethod paymentStatus totalAmount paidAmount codAmount status shippingAddress',
      )
      .populate<{
        user: {
          _id: Types.ObjectId;
          name: string;
          email: string;
        } | null;
      }>('user', '_id name email')
      .lean();

    if (!payment) {
      throw new Error('PAYMENT_NOT_FOUND');
    }

    if (!payment.order) {
      throw new Error('PAYMENT_ORDER_NOT_FOUND');
    }

    if (!payment.user) {
      throw new Error('PAYMENT_CUSTOMER_NOT_FOUND');
    }

    return {
      _id: payment._id.toString(),

      transactionId: payment.transactionId ?? undefined,

      gatewayTransactionId:
        payment.gatewayTransactionId ?? undefined,

      status: payment.status,

      paymentType: payment.paymentType,

      gateway: payment.gateway,

      amount: payment.amount,

      currency: payment.currency,

      initiatedAt: payment.initiatedAt.toISOString(),

      paidAt: payment.paidAt
        ? payment.paidAt.toISOString()
        : undefined,

      createdAt: payment.createdAt.toISOString(),

      updatedAt: payment.updatedAt.toISOString(),

      order: {
        _id: payment.order._id.toString(),
        orderNumber: payment.order.orderNumber,
        paymentMethod: payment.order.paymentMethod,
        paymentStatus: payment.order.paymentStatus,
        totalAmount: payment.order.totalAmount,
        paidAmount: payment.order.paidAmount,
        codAmount: payment.order.codAmount,
        status: payment.order.status,
      },

      customer: {
        _id: payment.user._id.toString(),
        name: payment.user.name,
        email: payment.user.email,
        phone: payment.order.shippingAddress?.phone ?? '',
      },
    };
  }

  /**
   * Escape user supplied search text before creating RegExp.
   */
  private escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}

export default new AdminPaymentService();