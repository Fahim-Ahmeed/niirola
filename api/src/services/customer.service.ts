import { Types } from 'mongoose';

import { Address } from '../models/address.model';
import { Order } from '../models/order.model';
import User from '../models/user.model';

/*
 * ============================================================
 * ADMIN
 * GET CUSTOMER DETAILS
 * ============================================================
 *
 * Returns:
 * - customer information
 * - order statistics
 * - saved addresses
 * - order history
 */

export const getCustomerDetails = async (customerId: string) => {
  /*
   * 1. Validate customer ID
   */
  if (!Types.ObjectId.isValid(customerId)) {
    throw new Error('INVALID_CUSTOMER_ID');
  }

  const customerObjectId = new Types.ObjectId(customerId);

  /*
   * 2. Find customer
   *
   * role: customer ensures an admin account
   * cannot be accessed through this resource.
   */
  const customer = await User.findOne({
    _id: customerObjectId,
    role: 'customer',
  })
    .select('+password googleId')
    .lean();

  if (!customer) {
    throw new Error('CUSTOMER_NOT_FOUND');
  }

  /*
   * 3. Get customer orders
   */
  const orders = await Order.find({
    user: customerObjectId,
  })
    .select(
      '_id items subtotal deliveryCharge totalAmount status trackingNumber carrier createdAt updatedAt',
    )
    .sort({ createdAt: -1 })
    .lean();

  /*
   * 4. Calculate order statistics
   *
   * Cancelled orders are excluded from total spent.
   */
  const totalOrders = orders.length;

  const totalSpent = orders.reduce((total, order) => {
    if (order.status === 'cancelled') {
      return total;
    }

    return total + order.totalAmount;
  }, 0);

  /*
   * 5. Last order
   *
   * Orders are already sorted by createdAt DESC.
   */
  const lastOrder = orders[0] ?? null;

  /*
   * 6. Get saved customer addresses
   */
  const addresses = await Address.find({
    user: customerObjectId,
  })
    .sort({
      isDefault: -1,
      createdAt: -1,
    })
    .lean();

  /*
   * 7. Return customer details
   */
  return {
    customer: {
      id: customer._id,
      name: customer.name,
      email: customer.email,
      role: customer.role,

      profileImage: customer.profileImage?.url ? customer.profileImage : null,

      isEmailVerified: customer.isEmailVerified,
      isActive: customer.isActive,

      authentication: {
        google: Boolean(customer.googleId),
        password: Boolean(customer.password),
      },

      createdAt: customer.createdAt,
      updatedAt: customer.updatedAt,
    },

    statistics: {
      totalOrders,
      totalSpent,
      lastOrder: lastOrder
        ? {
            id: lastOrder._id,
            status: lastOrder.status,
            totalAmount: lastOrder.totalAmount,
            createdAt: lastOrder.createdAt,
          }
        : null,
    },

    addresses,

    orders,
  };
};
