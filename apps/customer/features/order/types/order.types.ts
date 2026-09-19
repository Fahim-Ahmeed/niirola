/*
 * ============================================================
 * ORDER STATUS
 * ============================================================
 */

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

/*
 * ============================================================
 * PAYMENT
 * ============================================================
 */

export type PaymentStatus = "pending" | "paid" | "failed" | "cancelled" | "refunded";

export type PaymentGateway = "sslcommerz" | "bkash";

export type PaymentMethod = "COD" | "SSLCOMMERZ" | "BKASH";

/*
 * ============================================================
 * SHIPPING
 * ============================================================
 */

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
 *
 * Order stores both location IDs and immutable display names.
 * IDs are useful for reference while names are used for display.
 * ============================================================
 */

export interface ShippingAddress {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;

  division: string;
  district: string;
  upazila: string;
  area?: string | null;

  divisionName: string;
  districtName: string;
  upazilaName: string;
  areaName?: string | null;

  addressLine: string;
  postalCode?: string | null;

  latitude?: number;
  longitude?: number;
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
 *
 * Order contains order/payment/financial snapshots.
 *
 * Shipment-specific information such as:
 * - trackingNumber
 * - carrier
 * - estimatedDeliveryDate
 * - estimatedDeliveryDays
 *
 * comes from the order tracking endpoint and is therefore
 * intentionally NOT part of this interface.
 * ============================================================
 */

export interface Order {
  _id: string;

  user: string;

  items: OrderItem[];

  shippingAddress: ShippingAddress;

  shippingZone: ShippingZone;

  /*
   * ==========================================================
   * SHIPPING / FINANCIAL SNAPSHOT
   * ==========================================================
   */

  customerShippingCharge: number;

  subtotal: number;

  discountAmount: number;

  totalAmount: number;

  /*
   * ==========================================================
   * PAYMENT
   * ==========================================================
   */

  paymentMethod: PaymentMethod;

  advanceAmount: number;

  paidAmount: number;

  codAmount: number;

  /*
   * ==========================================================
   * ORDER STATUS
   * ==========================================================
   */

  status: OrderStatus;

  /*
   * ==========================================================
   * ORDER STATUS HISTORY
   * ==========================================================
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
 *
 * Shipment/tracking-specific information belongs here rather
 * than directly on the Order interface.
 * ============================================================
 */

export interface OrderTrackingResponse {
  orderId: string;

  /*
   * Order domain status.
   */
  status: OrderStatus;

  /*
   * Shipment information.
   */
  trackingNumber?: string | null;
  carrier?: string | null;
  estimatedDeliveryDate?: string | null;

  /*
   * Order lifecycle history.
   */
  trackingHistory: TrackingHistoryItem[];

  createdAt: string;
  updatedAt: string;
}
