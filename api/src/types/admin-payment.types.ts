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

  order: {
    _id: string;
    orderNumber: string;
    paymentMethod: string;
    paymentStatus: string;
    totalAmount: number;
    paidAmount: number;
    codAmount: number;
    status: string;
  };

  customer: {
    _id: string;
    name: string;
    email: string;
    phone: string;
  };
}

export interface AdminPaymentDetail extends AdminPaymentListItem {
  createdAt: string;
  updatedAt: string;
}