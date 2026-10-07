/*
 * ============================================================
 * DASHBOARD OVERVIEW
 * ============================================================
 */

export interface DashboardOverview {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;

  pendingOrders: number;

  activeProducts: number;

  lowStockVariants: number;
  outOfStockVariants: number;

  pendingReviews: number;
}

/*
 * ============================================================
 * ORDER STATISTICS
 * ============================================================
 */

export interface DashboardOrderStats {
  pending: number;
  confirmed: number;
  processing: number;
  shipped: number;
  out_for_delivery: number;
  delivered: number;
  cancelled: number;
}

/*
 * ============================================================
 * REVENUE TREND
 * ============================================================
 */

export interface DashboardRevenuePoint {
  date: string;
  revenue: number;
}

/*
 * ============================================================
 * RECENT ORDER
 * ============================================================
 */

export interface DashboardOrderUser {
  _id: string;
  name: string;
  email: string;
}

export interface DashboardOrderItem {
  product: string;
  variant: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
}

export interface DashboardRecentOrder {
  _id: string;
orderNumber: string;
  user: DashboardOrderUser;

  items: DashboardOrderItem[];

  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;

  status: string;

  trackingNumber?: string | null;

  createdAt: string;
}

/*
 * ============================================================
 * RECENT CUSTOMER
 * ============================================================
 */

export interface DashboardRecentCustomer {
  _id: string;

  name: string;
  email: string;

  profileImage?: {
    url: string;
    publicId?: string;
    source: 'google' | 'uploaded' | 'default';
  };

  isEmailVerified: boolean;
  isActive: boolean;

  createdAt: string;
}

/*
 * ============================================================
 * INVENTORY ACTIVITY
 * ============================================================
 */

export type DashboardInventoryTransactionType =
  'RESTOCK' | 'ADJUSTMENT' | 'ORDER_DEDUCTION' | 'ORDER_CANCELLATION' | 'REFUND';

export interface DashboardInventoryVariant {
  _id: string;
  sku: string;

  product:
    | string
    | {
        _id: string;
        name?: string;
      };

  stockQuantity: number;
}

export interface DashboardInventoryUser {
  _id: string;
  name: string;
  email: string;
}

export interface DashboardInventoryOrder {
  _id: string;
  status: string;
}

export interface DashboardInventoryActivity {
  _id: string;

  variant: DashboardInventoryVariant;

  type: DashboardInventoryTransactionType;

  quantity: number;

  previousStock: number;
  newStock: number;

  reason?: string;
  note?: string;

  performedBy?: DashboardInventoryUser | null;

  order?: DashboardInventoryOrder | null;

  createdAt: string;
}

/*
 * ============================================================
 * REVIEW STATISTICS
 * ============================================================
 */

export interface DashboardReviewStats {
  pending: number;
  approved: number;
  rejected: number;

  averageRating: number;
}

/*
 * ============================================================
 * DASHBOARD DATA
 * ============================================================
 */

export interface AdminDashboardData {
  overview: DashboardOverview;

  orderStats: DashboardOrderStats;

  revenue: DashboardRevenuePoint[];

  recentOrders: DashboardRecentOrder[];

  recentCustomers: DashboardRecentCustomer[];

  inventoryActivity: DashboardInventoryActivity[];

  reviewStats: DashboardReviewStats;
}

/*
 * ============================================================
 * API RESPONSE
 * ============================================================
 */

export interface AdminDashboardResponse {
  success: boolean;
  message: string;
  data: AdminDashboardData;
}
