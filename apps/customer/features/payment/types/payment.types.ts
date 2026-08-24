export type PaymentStatus = "pending" | "paid" | "failed" | "cancelled" | "refunded";

/*
 * ============================================================
 * INITIATE PAYMENT
 * ============================================================
 */

export interface InitiatePaymentRequest {
  orderId: string;
}

export interface InitiatePaymentData {
  gateway: string;
  paymentUrl: string;
  transactionId: string;
}

export interface InitiatePaymentResponse {
  success: boolean;
  message: string;
  data: InitiatePaymentData;
}

/*
 * ============================================================
 * PAYMENT DETAILS
 * ============================================================
 */

export interface PaymentDetails {
  status: PaymentStatus;

  transactionId?: string;

  gatewayTransactionId?: string;

  amount?: number;

  currency?: string;

  gateway?: string;

  orderId: string;

  paidAt?: string;
}

export interface PaymentDetailsResponse {
  success: boolean;
  message: string;
  data: PaymentDetails;
}
export type PaymentResultStatus = "success" | "failed" | "cancelled";

export interface PaymentResultData {
  status: PaymentResultStatus;

  transactionId?: string;

  gatewayTransactionId?: string;

  amount?: number;

  currency?: string;

  gateway?: string;

  paymentMethod?: string;

  orderId?: string;

  paidAt?: string;

  message?: string;
}
