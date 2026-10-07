import { Types } from 'mongoose';

import { Address, Order, User, Wishlist } from '../models';

export const getUserProfileOverview = async (userId: string) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  const objectUserId = new Types.ObjectId(userId);

  const user = await User.findById(objectUserId).select(
    'name email role profileImage isEmailVerified isActive createdAt updatedAt',
  );

  if (!user) {
    throw new Error('USER_NOT_FOUND');
  }

  if (!user.isActive) {
    throw new Error('ACCOUNT_INACTIVE');
  }

  const [
    totalOrders,
    processingOrders,
    deliveredOrders,
    cancelledOrders,
    wishlist,
    addressCount,
    defaultAddress,
    recentOrder,
  ] = await Promise.all([
    Order.countDocuments({
      user: objectUserId,
    }),

    Order.countDocuments({
      user: objectUserId,
      status: {
        $in: ['confirmed', 'processing', 'shipped'],
      },
    }),

    Order.countDocuments({
      user: objectUserId,
      status: 'delivered',
    }),

    Order.countDocuments({
      user: objectUserId,
      status: 'cancelled',
    }),

    Wishlist.findOne({
      user: objectUserId,
    }).select('products'),

    Address.countDocuments({
      user: objectUserId,
    }),

    Address.findOne({
      user: objectUserId,
      isDefault: true,
    }),

    Order.findOne({
      user: objectUserId,
    })
      .sort({
        createdAt: -1,
      })
      .select(
  '_id orderNumber user items shippingAddress shippingZone customerShippingCharge estimatedDelivery subtotal totalAmount status createdAt updatedAt',
),
  ]);

  const normalizedRecentOrder = recentOrder
    ? {
        _id: recentOrder._id,
         orderNumber: recentOrder.orderNumber,
        user: recentOrder.user,

        items: recentOrder.items,

        shippingAddress: recentOrder.shippingAddress,

        shippingZone: recentOrder.shippingZone,

        deliveryCharge: recentOrder.customerShippingCharge,

        estimatedDelivery: recentOrder.estimatedDelivery ?? null,

        subtotal: recentOrder.subtotal,
        totalAmount: recentOrder.totalAmount,

        status: recentOrder.status,

        createdAt: recentOrder.createdAt,
        updatedAt: recentOrder.updatedAt,
      }
    : null;

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profileImage: user.profileImage,
      isEmailVerified: user.isEmailVerified,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },

    summary: {
      orders: totalOrders,
      processingOrders,
      deliveredOrders,
      cancelledOrders,
      wishlistItems: wishlist?.products?.length ?? 0,
      addresses: addressCount,
    },

    defaultAddress,

    recentOrder: normalizedRecentOrder,
  };
};
