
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
 * ORDER PAYMENT
 * ============================================================
 *
 * This represents the payment state of the ORDER itself.
 * ============================================================
 */

export type PaymentStatus =
  | "unpaid"
  | "partially_paid"
  | "paid"
  | "failed"
  | "refunded";

/*
 * ============================================================
 * PAYMENT TRANSACTION
 * ============================================================
 *
 * This represents the state of an individual Payment document.
 * ============================================================
 */

export type PaymentTransactionStatus =
  | "pending"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded";

export type PaymentGateway = "sslcommerz" | "bkash";

export type PaymentMethod = "COD" | "SSLCOMMERZ" | "BKASH";

/*
 * ============================================================
 * SHIPPING
 * ============================================================
 */

export type ShippingZone =
  | "INSIDE_DHAKA"
  | "DHAKA_SUBURBAN"
  | "OUTSIDE_DHAKA";

export type TrackingUpdateSource =
  | "SYSTEM"
  | "ADMIN"
  | "CUSTOMER";

/*
 * ============================================================
 * ORDER ITEM
 * ============================================================
 */

export type OrderItemType = "PRODUCT" | "BUNDLE";

export interface OrderItemComponent {
  variant: string;
  quantity: number;
}

export interface OrderItem {
  type: OrderItemType;

  /*
   * Product order fields.
   */
  product?: string;
  variant?: string;

  /*
   * Bundle order fields.
   */
  bundle?: string;
  components?: OrderItemComponent[];

  /*
   * Snapshot fields.
   */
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

  customerVisible?: boolean;
}

/*
 * ============================================================
 * ORDER
 * ============================================================
 *
 * Order contains order/payment/financial snapshots.
 *
 * Business/customer-facing identifier:
 * - orderNumber
 *
 * Internal database identifier:
 * - _id
 *
 * Shipment-specific information such as:
 * - trackingNumber
 * - carrier
 * - estimatedDeliveryDate
 *
 * comes from the order tracking endpoint.
 * ============================================================
 */

export interface Order {
  _id: string;

  /*
   * Official business/customer-facing order identifier.
   *
   * Example:
   * NR-20261007-000009
   */
  orderNumber: string;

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

  paymentStatus: PaymentStatus;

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
 *
 * Payment represents an individual payment transaction.
 * ============================================================
 */

export interface Payment {
  _id?: string;

  /*
   * Internal Order MongoDB identifier.
   *
   * Do not replace this with orderNumber because this field
   * represents the database relationship.
   */
  order?: string;

  user?: string;

  amount: number;

  currency: string;

  gateway: PaymentGateway;

  status: PaymentTransactionStatus;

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
 * Shipment/tracking-specific information belongs here.
 *
 * Customer-facing order identifier:
 * - orderNumber
 *
 * Internal MongoDB _id is intentionally not exposed here.
 * ============================================================
 */

export interface OrderTrackingResponse {
  orderNumber: string;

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
