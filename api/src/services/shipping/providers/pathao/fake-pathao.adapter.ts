import type {
  CancelShipmentResult,
  CalculateShippingRatePayload,
  CalculateShippingRateResult,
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

import type { ShipmentStatus } from '../../../../types/shipping.types';

class FakePathaoAdapter implements ShippingProvider {
  readonly code = 'PATHAO' as const;

  async createShipment(
    payload: CreateShipmentPayload,
  ): Promise<CreateShipmentResult> {
    return {
      success: true,
      providerCode: 'PATHAO',
      shipmentId: `TEST-SHIPMENT-${payload.orderId}`,
      consignmentId: `TEST-CONSIGNMENT-${payload.orderId}`,
      trackingNumber: `TEST-TRACK-${payload.orderId}`,
      trackingUrl: `https://test.pathao.local/track/${payload.orderId}`,
      shippingCost: 60,
      estimatedDeliveryDays: '2-3',
      rawResponse: {
        test: true,
        orderId: payload.orderId,
      },
      message: 'Fake Pathao shipment created successfully',
    };
  }

  async getShipmentStatus(
    identifier: string,
  ): Promise<GetShipmentStatusResult> {
    return {
      success: true,
      providerCode: 'PATHAO',
      shipmentId: identifier,
      consignmentId: identifier,
      trackingNumber: identifier,
      status: 'CREATED',
      providerStatus: 'Created',
      timestamp: new Date(),
      trackingUrl: `https://test.pathao.local/track/${identifier}`,
      rawResponse: {
        test: true,
        identifier,
      },
      message: 'Fake Pathao shipment status retrieved',
    };
  }

  async cancelShipment(
    identifier: string,
  ): Promise<CancelShipmentResult> {
    return {
      success: true,
      providerCode: 'PATHAO',
      shipmentId: identifier,
      consignmentId: identifier,
      trackingNumber: identifier,
      message: 'Fake Pathao shipment cancelled',
      rawResponse: {
        test: true,
        identifier,
      },
    };
  }

  async calculateRate(
    payload: CalculateShippingRatePayload,
  ): Promise<CalculateShippingRateResult> {
    return {
      success: true,
      providerCode: 'PATHAO',
      deliveryCharge: 50,
      codFee: payload.isCOD ? payload.amount * 0.01 : 0,
      additionalFee: 0,
      totalCost: payload.isCOD
        ? 50 + payload.amount * 0.01
        : 50,
      estimatedDeliveryDays: '2-3',
      currency: 'BDT',
      rawResponse: {
        test: true,
      },
      message: 'Fake Pathao rate calculated',
    };
  }

  async checkServiceability(
    payload: CheckServiceabilityPayload,
  ): Promise<CheckServiceabilityResult> {
    return {
      success: true,
      providerCode: 'PATHAO',
      serviceable: true,
      zoneType: 'INSIDE_DHAKA',
      estimatedDeliveryDays: '2-3',
      message: 'Fake Pathao destination is serviceable',
      rawResponse: {
        test: true,
        destination: payload.destination,
      },
    };
  }

  async reconcileShipment(
    payload: ReconcileShipmentPayload,
  ): Promise<ReconcileShipmentResult> {
    return {
      success: true,
      providerCode: 'PATHAO',
      found: true,
      shipmentId:
        payload.shipmentId ?? `TEST-SHIPMENT-${payload.orderId}`,
      consignmentId:
        payload.consignmentId ?? `TEST-CONSIGNMENT-${payload.orderId}`,
      trackingNumber:
        payload.trackingNumber ?? `TEST-TRACK-${payload.orderId}`,
      status: 'CREATED',
      providerStatus: 'Created',
      rawResponse: {
        test: true,
        orderId: payload.orderId,
      },
      message: 'Fake Pathao shipment reconciliation succeeded',
    };
  }

  normalizeStatus(providerStatus: string): ShipmentStatus {
    const normalized = providerStatus.trim().toLowerCase();

    switch (normalized) {
      case 'created':
      case 'pickup requested':
        return 'CREATED';

      case 'picked up':
      case 'picked_up':
        return 'PICKED_UP';

      case 'in transit':
      case 'in_transit':
        return 'IN_TRANSIT';

      case 'out for delivery':
      case 'out_for_delivery':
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

      default:
        return 'CREATED';
    }
  }

  async verifyWebhook(
    payload: unknown,
    _headers: Record<string, string | string[] | undefined>,
  ): Promise<NormalizedWebhookEvent> {
    return {
      providerCode: 'PATHAO',
      status: 'CREATED',
      providerStatus: 'Created',
      timestamp: new Date(),
      rawPayload: payload,
      note: 'Fake Pathao webhook',
    };
  }
}

export { FakePathaoAdapter };