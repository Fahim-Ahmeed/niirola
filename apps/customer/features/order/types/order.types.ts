export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "pending" | "paid" | "failed" | "cancelled" | "refunded";

export type PaymentGateway = "sslcommerz" | "stripe";

export type ShippingZone = "INSIDE_DHAKA" | "OUTSIDE_DHAKA";

export type TrackingUpdateSource = "SYSTEM" | "ADMIN" | "CUSTOMER";

/*
 * ============================================================
 * ORDER ITEM
 * ============================================================
 */

export interface OrderItem {
  product: string;
  variant: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
}

/*
 * ============================================================
 * SHIPPING ADDRESS
 * ============================================================
 */

export interface ShippingAddress {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  addressLine: string;
  postalCode?: string;
}

/*
 * ============================================================
 * TRACKING HISTORY
 * ============================================================
 */

export interface TrackingHistoryItem {
  status: OrderStatus;
  note?: string;
  timestamp: string;
  updatedBy?: string | null;
  source: TrackingUpdateSource;
}

/*
 * ============================================================
 * ORDER
 * ============================================================
 */

export interface Order {
  _id: string;

  user: string;

  items: OrderItem[];

  shippingAddress: ShippingAddress;

  shippingZone: ShippingZone;

  deliveryCharge: number;

  estimatedDeliveryDays: string;

  subtotal: number;

  totalAmount: number;

  status: OrderStatus;

  /*
   * Delivery / tracking information
   */

  trackingNumber?: string | null;

  carrier?: string | null;

  estimatedDeliveryDate?: string | null;

  /*
   * Order status history
   */

  trackingHistory: TrackingHistoryItem[];

  createdAt: string;

  updatedAt: string;
}

/*
 * ============================================================
 * PAYMENT
 * ============================================================
 */

export interface Payment {
  _id?: string;

  order?: string;

  user?: string;

  amount: number;

  currency: string;

  gateway: PaymentGateway;

  status: PaymentStatus;

  transactionId?: string;

  gatewayTransactionId?: string;

  initiatedAt?: string;

  paidAt?: string;

  createdAt?: string;

  updatedAt?: string;
}

/*
 * ============================================================
 * ORDER + PAYMENT
 * ============================================================
 */

export interface OrderWithPayment {
  order: Order;

  payment: Payment | null;
}

/*
 * ============================================================
 * PAGINATION
 * ============================================================
 */

export interface Pagination {
  page: number;

  limit: number;

  totalOrders: number;

  totalPages: number;
}

/*
 * ============================================================
 * MY ORDERS
 * ============================================================
 */

export interface MyOrdersResponse {
  orders: Order[];

  pagination: Pagination;
}

/*
 * ============================================================
 * ORDER DETAILS
 * ============================================================
 */

export interface OrderDetailsResponse {
  order: Order;

  payment: Payment | null;
}

/*
 * ============================================================
 * ORDER TRACKING
 * ============================================================
 */

export interface OrderTrackingResponse {
  orderId: string;

  status: OrderStatus;

  trackingNumber?: string | null;

  carrier?: string | null;

  estimatedDeliveryDate?: string | null;

  estimatedDeliveryDays: string;

  trackingHistory: TrackingHistoryItem[];

  createdAt: string;

  updatedAt: string;
}
