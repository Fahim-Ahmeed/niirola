
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'COD' | 'SSLCOMMERZ' | 'BKASH';

/**
 * Order-level payment status.
 * This represents the financial state of the order itself.
 */
export type PaymentStatus =
  | 'unpaid'
  | 'partially_paid'
  | 'paid'
  | 'failed'
  | 'refunded';

/**
 * Payment transaction-level status.
 * This represents the state of an individual payment transaction.
 */
export type PaymentTransactionStatus =
  | 'pending'
  | 'paid'
  | 'failed'
  | 'cancelled'
  | 'refunded';

export type ShipmentStatus =
  | 'pending'
  | 'created'
  | 'picked_up'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'returned'
  | 'failed';

export type ShippingZone =
  | 'INSIDE_DHAKA'
  | 'DHAKA_SUBURBAN'
  | 'OUTSIDE_DHAKA';

export type AdminOrderTrackingSource =
  | 'SYSTEM'
  | 'ADMIN'
  | 'CUSTOMER';

export interface AdminOrderCustomer {
  _id: string;
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
}

export interface AdminOrderItem {
  type?: 'PRODUCT' | 'BUNDLE';

  product?: {
    _id: string;
    name: string;
    slug?: string;
  };

  variant?: {
    _id: string;
    sku?: string;
    name?: string;
  };

  bundle?: {
    _id: string;
    name?: string;
    slug?: string;
  };

  components?: Array<{
    variant: string;
    quantity: number;
  }>;

  productName?: string;
  variantName?: string;
  sku?: string;
  quantity: number;
  price: number;
  totalPrice?: number;
}

export interface AdminOrderShippingAddress {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  division?: string;
  district?: string;
  upazila?: string;
  area?: string;
  addressLine?: string;
  postalCode?: string;
  label?: 'Home' | 'Office' | 'Other';
}

export interface AdminOrderShippingPolicy {
  name?: string;
  description?: string;
}

export interface AdminOrderTrackingHistory { status: string; note?: string; source?: AdminOrderTrackingSource | string; customerVisible?: boolean; timestamp?: string; updatedBy?: | string | { _id: string; name?: string; email?: string; role?: string; }; }

export interface AdminOrder {
  _id: string;

  /**
   * Official business/customer-facing order identifier.
   *
   * Example:
   * NR-20261007-000009
   */
  orderNumber: string;

  user?: AdminOrderCustomer | string;

  items: AdminOrderItem[];

  shippingAddress?: AdminOrderShippingAddress;

  shippingZone?: ShippingZone;

  estimatedDelivery?: string;

  shippingPolicy?: AdminOrderShippingPolicy;

  customerShippingCharge?: number;

  totalWeight?: number;

  subtotal: number;

  discountAmount?: number;

  totalAmount: number;

  paymentMethod: PaymentMethod;

  /**
   * Order-level payment status.
   */
  paymentStatus: PaymentStatus;

  advanceAmount?: number;

  paidAmount?: number;

  codAmount?: number;

  status: OrderStatus;

  salesFinalizedAt?: string | null;

  risk?: unknown;

  trackingHistory?: AdminOrderTrackingHistory[];

  createdAt: string;

  updatedAt: string;
}

export interface AdminOrderPayment {
  _id: string;

  /**
   * Internal MongoDB Order identifier.
   */
  order?: string;

  paymentMethod?: PaymentMethod;

  /**
   * Transaction-level payment status.
   */
  status?: PaymentTransactionStatus;

  amount?: number;

  currency?: string;

  gateway?: string;

  transactionId?: string;

  gatewayTransactionId?: string;

  initiatedAt?: string;

  paidAt?: string;

  createdAt?: string;

  updatedAt?: string;
}

export interface AdminOrderCourierProvider {
  _id: string;

  name?: string;

  code?: string;

  logo?: string;

  supportsCOD?: boolean;

  supportsTracking?: boolean;

  priority?: number;
}

export interface AdminOrderShippingRate {
  _id: string;

  shippingZone?: ShippingZone;

  minWeight?: number;

  maxWeight?: number;

  baseCost?: number;

  additionalWeightStep?: number;

  additionalWeightCost?: number;

  codFeePercent?: number;
}

export interface AdminOrderShipmentTrackingHistory {
  status?: string;

  note?: string;

  timestamp?: string;

  source?: string;

  location?: string;

  description?: string;
}

export interface AdminOrderShipment {
  _id: string;

  /**
   * Internal MongoDB Order identifier.
   */
  order?: string;

  courierProvider?: AdminOrderCourierProvider | string | null;

  shippingRate?: AdminOrderShippingRate | string | null;

  trackingNumber?: string;

  status?: ShipmentStatus;

  packageWeight?: number;

  packageCount?: number;

  pickupAt?: string;

  deliveredAt?: string;

  estimatedDeliveryDate?: string;

  courierReference?: string;

  courierResponse?: unknown;

  trackingHistory?: AdminOrderShipmentTrackingHistory[];

  lastSyncedAt?: string;

  failureReason?: string;

  createdAt?: string;

  updatedAt?: string;
}

export interface AdminOrderListItem {
  order: AdminOrder;

  payment: AdminOrderPayment | null;

  shipment: AdminOrderShipment | null;
}

export interface AdminOrdersPagination {
  page: number;

  limit: number;

  totalOrders: number;

  totalPages: number;
}

export interface AdminOrdersResponse {
  orders: AdminOrderListItem[];

  pagination: AdminOrdersPagination;
}

export interface AdminOrdersQuery {
  page?: number;

  limit?: number;

  status?: OrderStatus;

  paymentMethod?: PaymentMethod;

  paymentStatus?: PaymentStatus;

  shipmentStatus?: ShipmentStatus;

  shippingZone?: ShippingZone;

  dateFrom?: string;

  dateTo?: string;

  search?: string;
}
