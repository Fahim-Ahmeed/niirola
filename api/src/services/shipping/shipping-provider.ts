import type { CourierProviderCode, ShipmentStatus } from '../../types/shipping.types';

export interface ShippingAddress {
  name: string;
  phone: string;

  division: string;
  district: string;
  area: string;

  addressLine: string;
  postalCode?: string;
}

export interface ShippingParcelItem {
  name: string;
  sku: string;
  quantity: number;
  unitPrice: number;
}

export interface CreateShipmentPayload {
  orderId: string;

  recipient: ShippingAddress;

  items: ShippingParcelItem[];

  /**
   * Total parcel value.
   */
  amount: number;

  /**
   * Parcel weight in grams.
   */
  weight: number;

  /**
   * Whether courier should collect payment
   * from the customer.
   */
  isCOD: boolean;

  /**
   * Optional merchant/reference identifier.
   */
  reference?: string;
}

export interface CreateShipmentResult {
  success: boolean;

  providerCode: CourierProviderCode;

  shipmentId?: string;
  consignmentId?: string;
  trackingNumber?: string;
  trackingUrl?: string;

  shippingCost?: number;

  estimatedDeliveryDays?: string;

  rawResponse?: unknown;

  message?: string;
}

export interface GetShipmentStatusResult {
  success: boolean;

  providerCode: CourierProviderCode;

  shipmentId?: string;
  consignmentId?: string;
  trackingNumber?: string;

  status: ShipmentStatus;

  /**
   * Original status returned by courier.
   *
   * Example:
   * "Pickup Requested"
   * "Delivered"
   * "Partial Delivery"
   */
  providerStatus?: string;

  timestamp?: Date;

  trackingUrl?: string;

  rawResponse?: unknown;

  message?: string;
}

export interface CancelShipmentResult {
  success: boolean;

  providerCode: CourierProviderCode;

  shipmentId?: string;
  consignmentId?: string;
  trackingNumber?: string;

  message?: string;

  rawResponse?: unknown;
}

export interface CalculateShippingRatePayload {
  origin?: {
    city?: string;
    district?: string;
  };

  destination: {
    city?: string;
    district?: string;
    area?: string;
  };

  weight: number;

  amount: number;

  isCOD: boolean;
}

export interface CalculateShippingRateResult {
  success: boolean;

  providerCode: CourierProviderCode;

  deliveryCharge: number;
  codFee: number;
  additionalFee: number;
  totalCost: number;

  estimatedDeliveryDays?: string;

  currency: 'BDT';

  rawResponse?: unknown;

  message?: string;
}

export interface NormalizedWebhookEvent {
  providerEventId?: string;

  providerCode: CourierProviderCode;

  shipmentId?: string;
  consignmentId?: string;
  trackingNumber?: string;

  status: ShipmentStatus;

  providerStatus: string;

  timestamp: Date;

  note?: string;

  rawPayload?: unknown;
}

export interface ShippingProvider {
  /**
   * Unique provider identifier.
   */
  readonly code: CourierProviderCode;

  /**
   * Create a shipment/consignment
   * with the courier.
   */
  createShipment(payload: CreateShipmentPayload): Promise<CreateShipmentResult>;

  /**
   * Get latest shipment status
   * from the courier.
   */
  getShipmentStatus(identifier: string): Promise<GetShipmentStatusResult>;

  /**
   * Cancel an existing shipment.
   */
  cancelShipment(identifier: string): Promise<CancelShipmentResult>;

  /**
   * Calculate delivery rate.
   *
   * Providers that do not support live rate calculation
   * can throw an UnsupportedOperation error.
   */
  calculateRate(payload: CalculateShippingRatePayload): Promise<CalculateShippingRateResult>;

  /**
   * Convert courier-specific status
   * into Niirola's normalized ShipmentStatus.
   */
  normalizeStatus(providerStatus: string): ShipmentStatus;

  /**
   * Verify and normalize an incoming webhook.
   */
  verifyWebhook(
    payload: unknown,
    headers: Record<string, string | string[] | undefined>,
  ): Promise<NormalizedWebhookEvent>;
}
