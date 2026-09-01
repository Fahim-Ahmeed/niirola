import {
  User,
  Product,
  ProductVariant,
  Order,
  Payment,
  Review,
  InventoryTransaction,
} from '../models';

/*
 * ============================================================
 * TYPES
 * ============================================================
 */

const REVENUE_DAYS = 30;
const RECENT_LIMIT = 10;

/*
 * ============================================================
 * DASHBOARD OVERVIEW
 * ============================================================
 */

const getOverview = async () => {
  const [
    totalCustomers,
    totalProducts,
    totalOrders,
    pendingOrders,
    activeProducts,
    lowStockVariants,
    outOfStockVariants,
    pendingReviews,
  ] = await Promise.all([
    User.countDocuments({
      role: 'customer',
      isActive: true,
    }),

    Product.countDocuments({
      isActive: true,
    }),

    Order.countDocuments(),

    Order.countDocuments({
      status: 'pending',
    }),

    Product.countDocuments({
      isActive: true,
    }),

    ProductVariant.countDocuments({
      isActive: true,
      stockQuantity: {
        $gt: 0,
      },
      $expr: {
        $lte: ['$stockQuantity', '$lowStockThreshold'],
      },
    }),

    ProductVariant.countDocuments({
      isActive: true,
      stockQuantity: 0,
    }),

    Review.countDocuments({
      status: 'pending',
    }),
  ]);

  /*
   * Revenue comes from successful payments.
   *
   * Refunded payments are excluded from current revenue.
   */

  const revenueResult = await Payment.aggregate([
    {
      $match: {
        status: 'paid',
      },
    },
    {
      $group: {
        _id: null,
        totalRevenue: {
          $sum: '$amount',
        },
      },
    },
  ]);

  const totalRevenue = revenueResult[0]?.totalRevenue ?? 0;

  return {
    totalRevenue,
    totalOrders,
    totalCustomers,
    totalProducts,
    pendingOrders,
    activeProducts,
    lowStockVariants,
    outOfStockVariants,
    pendingReviews,
  };
};

/*
 * ============================================================
 * ORDER STATISTICS
 * ============================================================
 */

const getOrderStats = async () => {
  const result = await Order.aggregate([
    {
      $group: {
        _id: '$status',
        count: {
          $sum: 1,
        },
      },
    },
  ]);

  const stats = {
    pending: 0,
    confirmed: 0,
    processing: 0,
    shipped: 0,
    out_for_delivery: 0,
    delivered: 0,
    cancelled: 0,
  };

  for (const item of result) {
    if (item._id in stats) {
      stats[item._id as keyof typeof stats] = item.count;
    }
  }

  return stats;
};

/*
 * ============================================================
 * REVENUE TREND
 * ============================================================
 *
 * Last 30 days.
 *
 * Only paid payments are included.
 */

const getRevenueTrend = async () => {
  const startDate = new Date();

  startDate.setHours(0, 0, 0, 0);
  startDate.setDate(startDate.getDate() - (REVENUE_DAYS - 1));

  const result = await Payment.aggregate([
    {
      $match: {
        status: 'paid',
        createdAt: {
          $gte: startDate,
        },
      },
    },

    {
      $group: {
        _id: {
          $dateToString: {
            format: '%Y-%m-%d',
            date: '$createdAt',
          },
        },

        revenue: {
          $sum: '$amount',
        },
      },
    },

    {
      $sort: {
        _id: 1,
      },
    },
  ]);

  /*
   * Create all dates so the frontend receives 0
   * for days without sales.
   */

  const revenueMap = new Map<string, number>();

  for (const item of result) {
    revenueMap.set(item._id, item.revenue);
  }

  const revenue: {
    date: string;
    revenue: number;
  }[] = [];

  for (let index = 0; index < REVENUE_DAYS; index += 1) {
    const date = new Date(startDate);

    date.setDate(startDate.getDate() + index);

    const dateString = date.toISOString().slice(0, 10);

    revenue.push({
      date: dateString,
      revenue: revenueMap.get(dateString) ?? 0,
    });
  }

  return revenue;
};

/*
 * ============================================================
 * RECENT ORDERS
 * ============================================================
 */

const getRecentOrders = async () => {
  return Order.find()
    .populate('user', 'name email')
    .sort({
      createdAt: -1,
    })
    .limit(RECENT_LIMIT)
    .select('_id user items subtotal deliveryCharge totalAmount status trackingNumber createdAt')
    .lean();
};

/*
 * ============================================================
 * RECENT CUSTOMERS
 * ============================================================
 */

const getRecentCustomers = async () => {
  return User.find({
    role: 'customer',
  })
    .sort({
      createdAt: -1,
    })
    .limit(RECENT_LIMIT)
    .select('_id name email profileImage isEmailVerified isActive createdAt')
    .lean();
};

/*
 * ============================================================
 * RECENT INVENTORY ACTIVITY
 * ============================================================
 */

const getRecentInventoryTransactions = async () => {
  return InventoryTransaction.find()
    .populate('variant', 'sku product stockQuantity')
    .populate('performedBy', 'name email')
    .populate('order', '_id status')
    .sort({
      createdAt: -1,
    })
    .limit(RECENT_LIMIT)
    .select(
      '_id variant type quantity previousStock newStock reason note performedBy order createdAt',
    )
    .lean();
};

/*
 * ============================================================
 * REVIEW STATISTICS
 * ============================================================
 */

const getReviewStats = async () => {
  const [statusResult, ratingResult] = await Promise.all([
    Review.aggregate([
      {
        $group: {
          _id: '$status',
          count: {
            $sum: 1,
          },
        },
      },
    ]),

    Review.aggregate([
      {
        $match: {
          status: 'approved',
        },
      },
      {
        $group: {
          _id: null,
          averageRating: {
            $avg: '$rating',
          },
          totalApproved: {
            $sum: 1,
          },
        },
      },
    ]),
  ]);

  const stats = {
    pending: 0,
    approved: 0,
    rejected: 0,
    averageRating: 0,
  };

  for (const item of statusResult) {
    if (item._id in stats) {
      stats[item._id as 'pending' | 'approved' | 'rejected'] = item.count;
    }
  }

  stats.averageRating = Number((ratingResult[0]?.averageRating ?? 0).toFixed(2));

  return stats;
};

/*
 * ============================================================
 * DASHBOARD
 * ============================================================
 */

export const getAdminDashboard = async () => {
  const [
    overview,
    orderStats,
    revenue,
    recentOrders,
    recentCustomers,
    inventoryActivity,
    reviewStats,
  ] = await Promise.all([
    getOverview(),
    getOrderStats(),
    getRevenueTrend(),
    getRecentOrders(),
    getRecentCustomers(),
    getRecentInventoryTransactions(),
    getReviewStats(),
  ]);

  return {
    overview,
    orderStats,
    revenue,
    recentOrders,
    recentCustomers,
    inventoryActivity,
    reviewStats,
  };
};
