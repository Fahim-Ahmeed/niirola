export type AdminPaymentStatus =
  | 'pending'
  | 'paid'
  | 'failed'
  | 'cancelled'
  | 'refunded';

export type AdminPaymentType =
  | 'FULL_PAYMENT'
  | 'COD_ADVANCE';

export type AdminPaymentGateway =
  | 'sslcommerz'
  | 'bkash';

export type AdminPaymentSortBy =
  | 'createdAt'
  | 'updatedAt'
  | 'amount'
  | 'paidAt'
  | 'initiatedAt';

export type AdminPaymentSortOrder = 'asc' | 'desc';

export interface AdminPaymentOrder {
  _id: string;
  orderNumber: string;
  paymentMethod: string;
  paymentStatus: string;
  totalAmount: number;
  paidAmount: number;
  codAmount: number;
  status: string;
}

export interface AdminPaymentCustomer {
  _id: string;
  name: string;
  email: string;
  phone: string;
}

export interface AdminPaymentListItem {
  _id: string;

  transactionId?: string;

  gatewayTransactionId?: string;

  status: AdminPaymentStatus;

  paymentType: AdminPaymentType;

  gateway: AdminPaymentGateway;

  amount: number;

  currency: string;

  initiatedAt: string;

  paidAt?: string;

  order: AdminPaymentOrder;

  customer: AdminPaymentCustomer;
}

export interface AdminPaymentDetail extends AdminPaymentListItem {
  createdAt: string;
  updatedAt: string;
}

export interface AdminPaymentsPagination {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export interface AdminPaymentsResponse {
  items: AdminPaymentListItem[];
  pagination: AdminPaymentsPagination;
}

export interface AdminPaymentsQuery {
  page?: number;
  limit?: number;

  search?: string;

  status?: AdminPaymentStatus;

  paymentType?: AdminPaymentType;

  gateway?: AdminPaymentGateway;

  dateFrom?: string;

  dateTo?: string;

  minAmount?: number;

  maxAmount?: number;

  sortBy?: AdminPaymentSortBy;

  sortOrder?: AdminPaymentSortOrder;
}