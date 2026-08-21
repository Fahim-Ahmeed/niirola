import { PaymentGateway, PaymentGatewayName } from './gateways/payment.gateway';

import { SSLCommerzGateway } from './gateways/sslcommerz.gateway';

const sslcommerzGateway = new SSLCommerzGateway();

export const getPaymentGateway = (gateway: PaymentGatewayName): PaymentGateway => {
  switch (gateway) {
    case 'sslcommerz':
      return sslcommerzGateway;

    default:
      throw new Error('PAYMENT_GATEWAY_NOT_SUPPORTED');
  }
};
