import type {
  CalculateShippingRatePayload,
  CalculateShippingRateResult,
  CancelShipmentResult,
  CheckServiceabilityPayload,
  CheckServiceabilityResult,
  CreateShipmentPayload,
  CreateShipmentResult,
  GetShipmentStatusResult,
  NormalizedWebhookEvent,
  ReconcileShipmentPayload,
  ReconcileShipmentResult,
  ShippingProvider,
} from '../../shipping-provider';
import type { ShippingProviderConfig } from '../../shipping-provider';
import { PathaoAuth } from './pathao.auth';
import type { CourierProviderCode, ShipmentStatus } from '../../../../types/shipping.types';

import {
  extractPathaoErrorMessage,
  mapCreateShipmentToPathao,
  mapPathaoCreateOrderResponse,
} from './pathao.mapper';

import type { PathaoCreateOrderResponse } from './pathao.mapper';

class PathaoAdapter implements ShippingProvider {
  readonly code: CourierProviderCode = 'PATHAO';
  private readonly pathaoAuth: PathaoAuth;
  constructor(config: ShippingProviderConfig) {
    this.pathaoAuth = new PathaoAuth(config);
  }
  /* ------------------------------------------------------------------------ */
  /* CREATE SHIPMENT                                                          */
  /* ------------------------------------------------------------------------ */

  async createShipment(payload: CreateShipmentPayload): Promise<CreateShipmentResult> {
    const { baseUrl, storeId, accessToken } = this.pathaoAuth.getConfig();

    if (!baseUrl) {
      throw new Error('PATHAO_BASE_URL_NOT_CONFIGURED');
    }

    if (!accessToken) {
      throw new Error('PATHAO_ACCESS_TOKEN_NOT_CONFIGURED');
    }

    if (!Number.isInteger(storeId) || storeId <= 0) {
      throw new Error('INVALID_PATHAO_STORE_ID');
    }

    /**
     * Pathao-specific endpoint stays inside the
     * Pathao provider implementation.
     */
    const url = `${baseUrl.replace(/\/+$/, '')}` + '/aladdin/api/v1/orders';

    const requestBody = mapCreateShipmentToPathao(payload, storeId);

    let response: Response;

    try {
      response = await fetch(url, {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',

          Authorization: `Bearer ${accessToken}`,
        },

        body: JSON.stringify(requestBody),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown network error';

      throw new Error(`PATHAO_REQUEST_FAILED: ${message}`);
    }

    /*
     * Pathao normally returns JSON, but an upstream
     * failure can still return an unexpected/empty body.
     */
    let responseBody: PathaoCreateOrderResponse;

    try {
      responseBody = (await response.json()) as PathaoCreateOrderResponse;
    } catch {
      throw new Error(`PATHAO_INVALID_RESPONSE_STATUS_${response.status}`);
    }

    if (!response.ok) {
      throw new Error(extractPathaoErrorMessage(responseBody, response.status));
    }

    const result = mapPathaoCreateOrderResponse(responseBody, payload.orderId);

    return {
      success: true,

      providerCode: this.code,

      shipmentId: result.shipmentId,

      consignmentId: result.consignmentId,

      trackingNumber: result.trackingNumber,

      shippingCost: result.shippingCost,

      rawResponse: responseBody,

      message: result.message,
    };
  }

  /* ------------------------------------------------------------------------ */
  /* SHIPMENT STATUS                                                          */
  /* ------------------------------------------------------------------------ */

  async getShipmentStatus(_identifier: string): Promise<GetShipmentStatusResult> {
    throw new Error('PATHAO_SHIPMENT_TRACKING_NOT_IMPLEMENTED');
  }

  /* ------------------------------------------------------------------------ */
  /* CANCEL SHIPMENT                                                          */
  /* ------------------------------------------------------------------------ */

  async cancelShipment(_identifier: string): Promise<CancelShipmentResult> {
    throw new Error('PATHAO_SHIPMENT_CANCELLATION_NOT_IMPLEMENTED');
  }

  /* ------------------------------------------------------------------------ */
  /* CALCULATE RATE                                                           */
  /* ------------------------------------------------------------------------ */

  async calculateRate(
    _payload: CalculateShippingRatePayload,
  ): Promise<CalculateShippingRateResult> {
    throw new Error('PATHAO_LIVE_RATE_CALCULATION_NOT_IMPLEMENTED');
  }

  /* ------------------------------------------------------------------------ */
  /* SERVICEABILITY                                                           */
  /* ------------------------------------------------------------------------ */

  async checkServiceability(
    _payload: CheckServiceabilityPayload,
  ): Promise<CheckServiceabilityResult> {
    /**
     * IMPORTANT:
     *
     * We intentionally do not call a fake Pathao
     * pre-order serviceability endpoint here.
     *
     * Pathao's current order API can resolve the delivery
     * area from the complete recipient address during
     * order creation.
     *
     * Therefore this capability is currently unsupported
     * as a separate pre-order operation.
     *
     * The actual Pathao location resolution happens during:
     *
     *   createShipment()
     *        ↓
     *   recipient_address
     *        ↓
     *   Pathao
     */
    throw new Error('PATHAO_PRE_ORDER_SERVICEABILITY_NOT_SUPPORTED');
  }

  /* ------------------------------------------------------------------------ */
  /* SHIPMENT RECONCILIATION                                                  */
  /* ------------------------------------------------------------------------ */

  async reconcileShipment(_payload: ReconcileShipmentPayload): Promise<ReconcileShipmentResult> {
    /**
     * IMPORTANT:
     *
     * Do not invent a Pathao reconciliation endpoint here.
     *
     * Automatic failover is only safe when Niirola can
     * reliably determine whether the previous createShipment()
     * request actually created a shipment.
     *
     * Until a verified Pathao API capability exists for:
     *
     * - merchant reference lookup, or
     * - shipment/consignment lookup,
     *
     * this adapter explicitly reports reconciliation as
     * unsupported.
     *
     * The assignment layer must therefore NOT assume that
     * an ambiguous Pathao request failed simply because
     * the HTTP request failed locally.
     */
    throw new Error('PATHAO_SHIPMENT_RECONCILIATION_NOT_SUPPORTED');
  }

  /* ------------------------------------------------------------------------ */
  /* STATUS NORMALIZATION                                                     */
  /* ------------------------------------------------------------------------ */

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
      case 'pickup':
        return 'PICKED_UP';

      case 'in_transit':
      case 'transit':
      case 'at_the_sorting_hub':
      case 'received_at_last_mile_hub':
        return 'IN_TRANSIT';

      case 'out_for_delivery':
      case 'out_delivery':
      case 'assigned_for_delivery':
        return 'OUT_FOR_DELIVERY';

      case 'delivered':
        return 'DELIVERED';

      case 'cancelled':
      case 'canceled':
      case 'pickup_cancelled':
        return 'CANCELLED';

      case 'returned':
      case 'return':
      case 'paid_return':
      case 'returned_to_merchant':
      case 'return_in_transit':
        return 'RETURNED';

      case 'failed':
      case 'pickup_failed':
      case 'delivery_failed':
      case 'on_hold':
        return 'FAILED';

      case 'pending':
      case 'created':
      case 'assigned_for_pickup':
      case 'pickup_assigned':
        return 'CREATED';

      default:
        /**
         * Unknown provider states must never silently
         * become a successful or terminal state.
         *
         * CREATED is the safest non-terminal fallback
         * until an explicit provider mapping is added.
         */
        return 'CREATED';
    }
  }

  /* ------------------------------------------------------------------------ */
  /* WEBHOOK                                                                  */
  /* ------------------------------------------------------------------------ */

  async verifyWebhook(
    _payload: unknown,
    _headers: Record<string, string | string[] | undefined>,
  ): Promise<NormalizedWebhookEvent> {
    /**
     * Webhook signature/authentication is intentionally
     * handled by the centralized CourierWebhookVerifier.
     *
     * Provider-specific webhook normalization will happen
     * in the webhook adapter/service layer.
     */
    throw new Error('PATHAO_WEBHOOK_VERIFICATION_HANDLED_EXTERNALLY');
  }
}

export { PathaoAdapter };
