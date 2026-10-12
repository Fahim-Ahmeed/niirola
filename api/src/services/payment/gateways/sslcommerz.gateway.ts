import { env } from '../../../config/env';

import {
  PaymentGateway,
  PaymentGatewayName,
  PaymentInitInput,
  PaymentInitResult,
  PaymentVerifyResult,
} from './payment.gateway';

export class SSLCommerzGateway implements PaymentGateway {
  readonly name: PaymentGatewayName = 'sslcommerz';

  private readonly initiateUrl = env.sslcommerzIsLive
    ? 'https://securepay.sslcommerz.com/gwprocess/v4/api.php'
    : 'https://sandbox.sslcommerz.com/gwprocess/v4/api.php';

  private readonly validationUrl = env.sslcommerzIsLive
    ? 'https://securepay.sslcommerz.com/validator/api/validationserverAPI.php'
    : 'https://sandbox.sslcommerz.com/validator/api/validationserverAPI.php';

  async initiatePayment(input: PaymentInitInput): Promise<PaymentInitResult> {
    if (!env.sslcommerzStoreId || !env.sslcommerzStorePassword) {
      throw new Error('SSLCOMMERZ_CREDENTIALS_MISSING');
    }

    /*
     * SSLCommerz tran_id must be unique.
     */
    const transactionId = this.generateTransactionId();

    const formData = new URLSearchParams();

    /*
     * Store credentials
     */
    formData.append('store_id', env.sslcommerzStoreId);

    formData.append('store_passwd', env.sslcommerzStorePassword);

    /*
     * Payment information
     */
    formData.append('total_amount', input.amount.toFixed(2));

    formData.append('currency', input.currency);

    formData.append('tran_id', transactionId);

    /*
     * Callback URLs
     */
    formData.append('success_url', env.paymentSuccessUrl);

    formData.append('fail_url', env.paymentFailUrl);

    formData.append('cancel_url', env.paymentCancelUrl);

    formData.append('ipn_url', env.paymentIpnUrl);

    /*
     * Customer information
     */
    formData.append('cus_name', input.customerName);

    formData.append('cus_email', input.customerEmail);

    formData.append('cus_phone', input.customerPhone);

    formData.append('cus_add1', 'Niirola Customer');

    formData.append('cus_city', 'Dhaka');

    formData.append('cus_country', 'Bangladesh');

    /*
     * Shipping information
     */
    formData.append('ship_name', input.customerName);

    formData.append('ship_add1', 'Niirola Customer');

    formData.append('ship_city', 'Dhaka');

    formData.append('ship_state', 'Dhaka');

    formData.append('ship_postcode', '1200');

    formData.append('ship_country', 'Bangladesh');

    formData.append('shipping_method', 'Courier');

    /*
     * Product information
     */
    formData.append('num_of_item', '1');

    formData.append('product_name', 'Niirola Order');

    formData.append('product_category', 'Cosmetics');

    formData.append('product_profile', 'general');

    /*
     * Send request to SSLCommerz
     */
    const response = await fetch(this.initiateUrl, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },

      body: formData.toString(),
    });

    if (!response.ok) {
      throw new Error('SSLCOMMERZ_INITIATION_FAILED');
    }

    const result = (await response.json()) as {
      status?: string;
      GatewayPageURL?: string;
      sessionkey?: string;
      failedreason?: string;
      tran_id?: string;
    };

    /*
     * SSLCommerz rejected the payment request
     */
    if (result.status !== 'SUCCESS' || !result.GatewayPageURL) {
      throw new Error(result.failedreason || 'SSLCOMMERZ_INITIATION_FAILED');
    }

    /*
     * Return payment URL to frontend
     */
    return {
      gateway: this.name,

      paymentUrl: result.GatewayPageURL,

      transactionId: result.tran_id || transactionId,
    };
  }

  async verifyPayment(valId: string): Promise<PaymentVerifyResult> {
    if (!env.sslcommerzStoreId || !env.sslcommerzStorePassword) {
      throw new Error('SSLCOMMERZ_CREDENTIALS_MISSING');
    }



    
    const params = new URLSearchParams();

    params.append('val_id', valId);

    params.append('store_id', env.sslcommerzStoreId);

    params.append('store_passwd', env.sslcommerzStorePassword);

    params.append('format', 'json');
    

    const response = await fetch(`${this.validationUrl}?${params.toString()}`, {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error('SSLCOMMERZ_VALIDATION_FAILED');
    }

    const result = (await response.json()) as {
      status?: string;
      tran_id?: string;
      val_id?: string;
      amount?: string;
      currency?: string;
      currency_type?: string;
      [key: string]: unknown;
    };

    const isValid = result.status === 'VALID' || result.status === 'VALIDATED';

    return {
      success: isValid,

      transactionId: result.tran_id,

      gatewayTransactionId: result.val_id,

      amount: result.amount ? Number(result.amount) : undefined,

      currency: result.currency_type || result.currency,

      rawResponse: result,
    };
  }

  private generateTransactionId(): string {
    const timestamp = Date.now().toString(36);

    const random = Math.random().toString(36).substring(2, 10);

    return `NII${timestamp}${random}`.toUpperCase();
  }
}
