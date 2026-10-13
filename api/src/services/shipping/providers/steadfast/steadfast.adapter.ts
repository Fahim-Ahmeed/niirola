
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

import type {
  CourierProviderCode,
  ShipmentStatus,
} from '../../../../types/shipping.types';

import { ProviderBookingNotCreatedError } from '../../shipping-provider.errors';
import { SteadfastAuth } from './steadfast.auth';

import {
  mapCreateShipmentToSteadfast,
  mapSteadfastStatus,
} from './steadfast.mapper';

import type {
  SteadfastCreateOrderResponse,
  SteadfastStatusResponse,
} from './steadfast.mapper';

const REQUEST_TIMEOUT_MS = 20_000;

const DEFINITE_REJECTION_STATUSES = new Set([
  400, 401, 403, 422, 429,
]);

class SteadfastAdapter implements ShippingProvider {
  readonly code: CourierProviderCode = 'STEADFAST';

  private readonly auth: SteadfastAuth;

  constructor(config: import('../../shipping-provider').ShippingProviderConfig) {
    this.auth = new SteadfastAuth(config);
  }

  async createShipment(
    payload: CreateShipmentPayload,
  ): Promise<CreateShipmentResult> {
    let config: ReturnType<SteadfastAuth['getConfig']>;
    let requestBody: ReturnType<typeof mapCreateShipmentToSteadfast>;

    /*
     * Validation/configuration failures occur before the
     * provider receives a booking request.
     */
    try {
      config = this.auth.getConfig();
      requestBody = mapCreateShipmentToSteadfast(payload);
    } catch (error) {
      throw new ProviderBookingNotCreatedError(
        error instanceof Error
          ? error.message
          : 'STEADFAST_PREFLIGHT_FAILED',
      );
    }

    let response: Response;

    try {
      response = await fetch(`${config.baseUrl}/create_order`, {
        method: 'POST',
        headers: this.auth.getHeaders(),
        body: JSON.stringify(requestBody),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (error) {
      /*
       * Network failure/timeout is ambiguous.
       * Steadfast may have received and created the booking.
       * Never convert this into a definite booking failure.
       */
      const message =
        error instanceof Error ? error.message : 'Unknown network error';

      throw new Error(`STEADFAST_BOOKING_REQUEST_FAILED: ${message}`);
    }

    const body = (await response.json().catch(() => null)) as
      | SteadfastCreateOrderResponse
      | null;

    const definiteRejection = DEFINITE_REJECTION_STATUSES.has(
      response.status,
    );

    if (!response.ok) {
      const message =
        `STEADFAST_BOOKING_HTTP_${response.status}: ` +
        (body?.message ?? 'Booking request failed');

      throw definiteRejection
        ? new ProviderBookingNotCreatedError(message)
        : new Error(message);
    }

    if (
      !body ||
      !body.consignment ||
      body.consignment.consignment_id == null
    ) {
      /*
       * A successful HTTP response without a usable identifier
       * may mean the provider created the shipment.
       */
      throw new Error('STEADFAST_BOOKING_RESPONSE_AMBIGUOUS');
    }

    const consignment = body.consignment;
    const consignmentId = String(consignment.consignment_id);
    const trackingNumber = consignment.tracking_code?.trim();

    return {
      success: true,
      providerCode: this.code,
      shipmentId: consignmentId,
      consignmentId,
      trackingNumber: trackingNumber || consignmentId,
      shippingCost:
        typeof consignment.delivery_charge === 'number'
          ? consignment.delivery_charge
          : typeof consignment.delivery_charge === 'string' &&
              consignment.delivery_charge.trim() !== '' &&
              Number.isFinite(Number(consignment.delivery_charge))
            ? Number(consignment.delivery_charge)
            : undefined,
      rawResponse: body,
      message: body.message ?? 'Steadfast shipment created successfully',
    };
  }

  async getShipmentStatus(
    identifier: string,
  ): Promise<GetShipmentStatusResult> {
    const consignmentId = identifier?.trim();

    if (!consignmentId) {
      throw new Error('STEADFAST_CONSIGNMENT_ID_REQUIRED');
    }

    const config = this.auth.getConfig();

    let response: Response;

    try {
      response = await fetch(
        `${config.baseUrl}/status_by_cid/${encodeURIComponent(consignmentId)}`,
        {
          method: 'GET',
          headers: this.auth.getHeaders(),
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        },
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown network error';

      throw new Error(`STEADFAST_STATUS_REQUEST_FAILED: ${message}`);
    }

    const body = (await response.json().catch(() => null)) as
      | SteadfastStatusResponse
      | null;

    if (!response.ok) {
      throw new Error(
        `STEADFAST_STATUS_HTTP_${response.status}: ` +
        (body?.message ?? 'Status request failed'),
      );
    }

    const providerStatus = body?.delivery_status?.trim();

    if (!providerStatus) {
      throw new Error('STEADFAST_STATUS_MISSING_IN_RESPONSE');
    }

    const timestamp = new Date();

    return {
      success: true,
      providerCode: this.code,
      consignmentId,
      trackingNumber: consignmentId,
      status: mapSteadfastStatus(providerStatus),
      providerStatus,
      timestamp,
      rawResponse: body,
    };
  }

  normalizeStatus(providerStatus: string): ShipmentStatus {
    return mapSteadfastStatus(providerStatus);
  }

  async cancelShipment(
    _identifier: string,
  ): Promise<CancelShipmentResult> {
    /*
     * Cancellation is not implemented until the exact
     * account-supported cancellation contract is verified.
     */
    throw new Error('STEADFAST_SHIPMENT_CANCELLATION_NOT_IMPLEMENTED');
  }

  async calculateRate(
    _payload: CalculateShippingRatePayload,
  ): Promise<CalculateShippingRateResult> {
    throw new Error('STEADFAST_LIVE_RATE_CALCULATION_NOT_IMPLEMENTED');
  }

  async verifyWebhook(
    _payload: unknown,
    _headers: Record<string, string | string[] | undefined>,
  ): Promise<NormalizedWebhookEvent> {
    /*
     * Do not accept unauthenticated events. Webhook verification
     * must be integrated with Niirola's central verifier.
     */
    throw new Error('STEADFAST_WEBHOOK_VERIFICATION_NOT_IMPLEMENTED');
  }
}

export { SteadfastAdapter };
