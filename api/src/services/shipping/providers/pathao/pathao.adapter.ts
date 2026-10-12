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


import type { PathaoCreateOrderRequest, PathaoCreateOrderResponse } from './pathao.mapper';
import { ProviderBookingNotCreatedError } from '../../shipping-provider.errors';

const PATHAO_REQUEST_TIMEOUT_MS = 20_000;

/**
 * Statuses where Pathao rejected the request and did NOT create an order.
 * 409/408/5xx are intentionally excluded (ambiguous).
 */
const PATHAO_DEFINITE_REJECTION_STATUSES = new Set([400, 401, 403, 422, 429]);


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
    /* PRE-FLIGHT: nothing sent to Pathao yet -> definite failure */
    let baseUrl: string;
    let accessToken: string;
    let requestBody: PathaoCreateOrderRequest;

    try {
      baseUrl = this.pathaoAuth.getBaseUrl();
      requestBody = mapCreateShipmentToPathao(payload, this.pathaoAuth.getStoreId());
      accessToken = await this.pathaoAuth.getAccessToken();
    } catch (error) {
      throw new ProviderBookingNotCreatedError(
        error instanceof Error ? error.message : 'PATHAO_PREFLIGHT_FAILED',
      );
    }

    const url = `${baseUrl.replace(/\/+$/, '')}/aladdin/api/v1/orders`;

    /* NETWORK: timeout/network error -> AMBIGUOUS (plain Error) */
    const send = async (token: string): Promise<Response> => {
      try {
        return await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(requestBody),
          signal: AbortSignal.timeout(PATHAO_REQUEST_TIMEOUT_MS),
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown network error';
        throw new Error(`PATHAO_REQUEST_FAILED: ${message}`);
      }
    };

    let response = await send(accessToken);

    /*
     * 401 = token rejected, order NOT created -> one safe retry
     * with a freshly issued token.
     */
    if (response.status === 401 && this.pathaoAuth.canIssueToken()) {
      try {
        accessToken = await this.pathaoAuth.getAccessToken({ forceRefresh: true });
      } catch (error) {
        throw new ProviderBookingNotCreatedError(
          error instanceof Error ? error.message : 'PATHAO_TOKEN_REFRESH_FAILED',
        );
      }

      response = await send(accessToken);
    }

    const isDefiniteRejection = PATHAO_DEFINITE_REJECTION_STATUSES.has(response.status);

    let responseBody: PathaoCreateOrderResponse;

    try {
      responseBody = (await response.json()) as PathaoCreateOrderResponse;
    } catch {
      const message = `PATHAO_INVALID_RESPONSE_STATUS_${response.status}`;
      throw isDefiniteRejection ? new ProviderBookingNotCreatedError(message) : new Error(message);
    }

    if (!response.ok) {
      const message = extractPathaoErrorMessage(responseBody, response.status);
      throw isDefiniteRejection ? new ProviderBookingNotCreatedError(message) : new Error(message);
    }

    /* HTTP success: mapping failure is AMBIGUOUS -> plain Error */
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


  async getShipmentStatus(identifier: string): Promise<GetShipmentStatusResult> {
    const consignmentId = identifier?.trim();

    if (!consignmentId) {
      throw new Error('PATHAO_CONSIGNMENT_ID_REQUIRED');
    }

    const baseUrl = this.pathaoAuth.getBaseUrl().replace(/\/+$/, '');

    const url = `${baseUrl}/aladdin/api/v1/orders/${encodeURIComponent(consignmentId)}/info`;

    const send = async (token: string): Promise<Response> => {
      try {
        return await fetch(url, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
          signal: AbortSignal.timeout(PATHAO_REQUEST_TIMEOUT_MS),
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown network error';

        throw new Error(`PATHAO_REQUEST_FAILED: ${message}`);
      }
    };

    let response = await send(await this.pathaoAuth.getAccessToken());

    /* Read-only call: safe to retry once with a fresh token. */
    if (response.status === 401 && this.pathaoAuth.canIssueToken()) {
      response = await send(await this.pathaoAuth.getAccessToken({ forceRefresh: true }));
    }

    const body = (await response.json().catch(() => null)) as {
      message?: string;
      data?: {
        consignment_id?: string;
        merchant_order_id?: string;
        order_status?: string;
        order_status_slug?: string;
        updated_at?: string;
      };
    } | null;

    if (!response.ok) {
      throw new Error(
        `PATHAO_STATUS_REQUEST_FAILED: ${body?.message ?? `status ${response.status}`}`,
      );
    }

    const data = body?.data;

    const providerStatus = data?.order_status_slug?.trim() || data?.order_status?.trim();

    if (!providerStatus) {
      throw new Error('PATHAO_STATUS_MISSING_IN_RESPONSE');
    }

    const updatedAt = data?.updated_at ? new Date(data.updated_at) : undefined;

    return {
      success: true,
      providerCode: this.code,
      consignmentId: data?.consignment_id ?? consignmentId,
      trackingNumber: data?.consignment_id ?? consignmentId,
      status: this.normalizeStatus(providerStatus),
      providerStatus,
      timestamp: updatedAt && !Number.isNaN(updatedAt.getTime()) ? updatedAt : undefined,
      rawResponse: body,
    };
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
        return 'picked_up';


      case 'in_transit':
      case 'transit':
      case 'at_the_sorting_hub':
      case 'received_at_last_mile_hub':
        return 'in_transit';


      case 'out_for_delivery':
      case 'out_delivery':
      case 'assigned_for_delivery':
        return 'out_for_delivery';


      case 'delivered':
        return 'delivered';


      case 'cancelled':
      case 'canceled':
      case 'pickup_cancelled':
        return 'cancelled';


      case 'returned':
      case 'return':
      case 'paid_return':
      case 'returned_to_merchant':
      case 'return_in_transit':
        return 'returned';


      case 'failed':
      case 'pickup_failed':
      case 'delivery_failed':
      case 'on_hold':
        return 'failed';


      case 'pending':
      case 'created':
      case 'assigned_for_pickup':
      case 'pickup_assigned':
        return 'created';


      default:
        /**
         * Unknown provider states must never silently
         * become a successful or terminal state.
         *
         * CREATED is the safest non-terminal fallback
         * until an explicit provider mapping is added.
         */
        return 'created';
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
