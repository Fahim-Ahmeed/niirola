export type OrderStatus =
  "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";

export type PaymentStatus = "pending" | "paid" | "failed" | "cancelled" | "refunded";

export type PaymentGateway = "sslcommerz" | "stripe";

export interface OrderItem {
  product: string;
  variant: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
}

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

export interface Order {
  _id: string;
  user: string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  shippingZone: "INSIDE_DHAKA" | "OUTSIDE_DHAKA";
  deliveryCharge: number;
  estimatedDeliveryDays: string;
  subtotal: number;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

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

export interface OrderWithPayment {
  order: Order;
  payment: Payment | null;
}

export interface Pagination {
  page: number;
  limit: number;
  totalOrders: number;
  totalPages: number;
}

export interface MyOrdersResponse {
  orders: Order[];
  pagination: Pagination;
}

export interface OrderDetailsResponse {
  order: Order;
  payment: Payment | null;
}
