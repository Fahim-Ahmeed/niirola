export type PaymentGatewayName = 'sslcommerz' | 'stripe';

export interface PaymentInitInput {
  paymentId: string;
  orderId: string;
  amount: number;
  currency: string;

  customerName: string;
  customerEmail: string;
  customerPhone: string;
}

export interface PaymentInitResult {
  success?: boolean;

  gateway: PaymentGatewayName;

  paymentUrl: string;

  transactionId?: string;

  gatewayTransactionId?: string;
}

export interface PaymentVerifyResult {
  success: boolean;

  transactionId?: string;

  gatewayTransactionId?: string;

  amount?: number;

  currency?: string;

  rawResponse?: unknown;
}

export interface PaymentGateway {
  readonly name: PaymentGatewayName;

  initiatePayment(input: PaymentInitInput): Promise<PaymentInitResult>;

  verifyPayment(transactionId: string): Promise<PaymentVerifyResult>;
}
