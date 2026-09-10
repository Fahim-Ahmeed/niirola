import { shippingConfig } from '../../../../config/shipping.config';

import type {
  CalculateShippingRatePayload,
  CalculateShippingRateResult,
  CancelShipmentResult,
  CreateShipmentPayload,
  CreateShipmentResult,
  GetShipmentStatusResult,
  NormalizedWebhookEvent,
  ShippingProvider,
} from '../../shipping-provider';

import type { CourierProviderCode, ShipmentStatus } from '../../../../types/shipping.types';

interface PathaoCreateOrderResponse {
  message?: string;

  data?: {
    consignment_id?: string;
    merchant_order_id?: string;
    order_status?: string;
    delivery_fee?: number;
    tracking_code?: string;
  };

  [key: string]: unknown;
}

class PathaoAdapter implements ShippingProvider {
  readonly code: CourierProviderCode = 'PATHAO';

  private readonly config = shippingConfig.pathao;

  /**
   * Create a parcel/order in Pathao.
   *
   * Pathao currently accepts the complete recipient address and
   * resolves the delivery area itself.
   */
  async createShipment(payload: CreateShipmentPayload): Promise<CreateShipmentResult> {
    const url = `${this.config.baseUrl}/aladdin/api/v1/orders`;

    const itemDescription = payload.items
      .map((item) => `${item.name} x${item.quantity}`)
      .join(', ');

    /**
     * Our internal weight is grams.
     * Pathao expects kilograms.
     *
     * Example:
     * 500g → "0.5"
     * 1000g → "1"
     */
    const weightInKg = payload.weight / 1000;

    if (weightInKg <= 0) {
      throw new Error('Parcel weight must be greater than 0');
    }

    const response = await fetch(url, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',

        Authorization: `Bearer ${this.config.accessToken}`,
      },

      body: JSON.stringify({
        store_id: Number(this.config.storeId),

        merchant_order_id: payload.orderId,

        recipient_name: payload.recipient.name,

        recipient_phone: payload.recipient.phone,

        recipient_address: this.buildRecipientAddress(payload),

        /**
         * 48 = standard delivery according
         * to the documented merchant API example.
         */
        delivery_type: 48,

        /**
         * 2 = parcel.
         */
        item_type: 2,

        special_instruction: '',

        item_quantity: payload.items.reduce((total, item) => total + item.quantity, 0),

        item_weight: weightInKg.toString(),

        item_description: itemDescription || 'Niirola order',

        /**
         * For prepaid orders there is nothing
         * for Pathao to collect.
         *
         * For COD orders, this becomes the
         * amount Pathao should collect.
         */
        amount_to_collect: payload.isCOD ? payload.amount : 0,
      }),
    });

    const responseBody = (await response.json()) as PathaoCreateOrderResponse;

    if (!response.ok) {
      throw new Error(this.extractErrorMessage(responseBody, response.status));
    }

    const data = responseBody.data;

    if (!data) {
      throw new Error('Pathao returned an invalid create shipment response');
    }

    return {
      success: true,

      providerCode: this.code,

      shipmentId: data.merchant_order_id ?? payload.orderId,

      consignmentId: data.consignment_id,

      trackingNumber: data.tracking_code ?? data.consignment_id,

      shippingCost: typeof data.delivery_fee === 'number' ? data.delivery_fee : undefined,

      rawResponse: responseBody,

      message: responseBody.message ?? 'Pathao shipment created successfully',
    };
  }

  /**
   * Tracking endpoint should be implemented once
   * the exact merchant tracking API contract is locked.
   */
  async getShipmentStatus(_identifier: string): Promise<GetShipmentStatusResult> {
    throw new Error('Pathao shipment tracking is not implemented yet');
  }

  /**
   * Cancellation endpoint should be implemented
   * after locking the exact Pathao merchant API contract.
   */
  async cancelShipment(_identifier: string): Promise<CancelShipmentResult> {
    throw new Error('Pathao shipment cancellation is not implemented yet');
  }

  /**
   * Pathao delivery charge is currently better handled
   * by the ShippingRate layer unless we explicitly integrate
   * a live rate API.
   */
  async calculateRate(
    _payload: CalculateShippingRatePayload,
  ): Promise<CalculateShippingRateResult> {
    throw new Error('Pathao live rate calculation is not implemented yet');
  }

  /**
   * Normalize Pathao status into Niirola's shipment status.
   *
   * Provider status values can evolve, so unknown values
   * should not silently become DELIVERED or another terminal state.
   */
  normalizeStatus(providerStatus: string): ShipmentStatus {
    const status = providerStatus
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, '_');

    switch (status) {
      case 'pickup_requested':
      case 'pickup_request':
      case 'picked':
      case 'picked_up':
        return 'PICKED_UP';

      case 'in_transit':
      case 'transit':
        return 'IN_TRANSIT';

      case 'out_for_delivery':
      case 'out_delivery':
        return 'OUT_FOR_DELIVERY';

      case 'delivered':
        return 'DELIVERED';

      case 'cancelled':
      case 'canceled':
        return 'CANCELLED';

      case 'returned':
        return 'RETURNED';

      case 'failed':
        return 'FAILED';

      case 'created':
      case 'pending':
      default:
        return 'CREATED';
    }
  }

  /**
   * Webhook verification will be implemented after
   * locking the exact webhook signature/payload contract.
   */
  async verifyWebhook(
    _payload: unknown,
    _headers: Record<string, string | string[] | undefined>,
  ): Promise<NormalizedWebhookEvent> {
    throw new Error('Pathao webhook verification is not implemented yet');
  }

  private buildRecipientAddress(payload: CreateShipmentPayload): string {
    return [
      payload.recipient.addressLine,
      payload.recipient.area,
      payload.recipient.district,
      payload.recipient.division,
      payload.recipient.postalCode,
    ]
      .filter(Boolean)
      .join(', ');
  }

  private extractErrorMessage(body: PathaoCreateOrderResponse, statusCode: number): string {
    if (typeof body.message === 'string') {
      return `Pathao API error: ${body.message}`;
    }

    return `Pathao API request failed with status ${statusCode}`;
  }
}

export { PathaoAdapter };
