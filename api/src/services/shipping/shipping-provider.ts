import type { CourierProviderCode, ShipmentStatus } from '../../types/shipping.types';

/*
 * ============================================================
 * SHIPPING ADDRESS
 * ============================================================
 *
 * This represents the canonical customer/order address
 * passed to a courier provider.
 *
 * Customer address hierarchy:
 *
 * District
 *   ├── Upazila → Area
 *   └── Thana
 *
 * Therefore area is optional.
 * ============================================================
 */

export interface ShippingAddress {
  name: string;

  phone: string;

  division: string;
  divisionName: string;

  district: string;
  districtName: string;

  parentLocation: string;
  parentLocationType: 'UPAZILA' | 'THANA';
  parentLocationName: string;

  area?: string;
  areaName?: string;

  addressLine: string;

  postalCode?: string;
}

/*
 * ============================================================
 * SHIPMENT ITEMS
 * ============================================================
 */

export interface ShippingParcelItem {
  name: string;

  sku: string;

  quantity: number;

  unitPrice: number;
}

/*
 * ============================================================
 * CREATE SHIPMENT
 * ============================================================
 */

export interface CreateShipmentPayload {
  orderId: string;

  recipient: ShippingAddress;

  items: ShippingParcelItem[];

  /**
   * Total parcel value.
   */
  amount: number;

  /**
   * Amount courier should collect
   * from the customer.
   */
  codAmount: number;

  /**
   * Whether courier should collect payment
   * from the customer.
   */
  isCOD: boolean;

  /**
   * Parcel weight in grams.
   */
  weight: number;

  /**
   * Merchant-side reference.
   *
   * Niirola currently uses the order ID here.
   *
   * IMPORTANT:
   *
   * The provider adapter must only treat this as an
   * idempotency key if the provider API explicitly
   * guarantees that behavior.
   */
  reference?: string;
}

/*
 * ============================================================
 * CREATE SHIPMENT RESULT
 * ============================================================
 */

export interface CreateShipmentResult {
  success: boolean;

  providerCode: CourierProviderCode;

  shipmentId?: string;

  consignmentId?: string;

  trackingNumber?: string;

  trackingUrl?: string;

  /**
   * Actual courier logistics cost.
   *
   * IMPORTANT:
   *
   * This is NOT the customer-facing Niirola
   * shipping charge.
   */
  shippingCost?: number;

  estimatedDeliveryDays?: string;

  rawResponse?: unknown;

  message?: string;
}

/*
 * ============================================================
 * SHIPMENT STATUS
 * ============================================================
 */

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
   *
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

/*
 * ============================================================
 * CANCEL SHIPMENT
 * ============================================================
 */

export interface CancelShipmentResult {
  success: boolean;

  providerCode: CourierProviderCode;

  shipmentId?: string;

  consignmentId?: string;

  trackingNumber?: string;

  message?: string;

  rawResponse?: unknown;
}

/*
 * ============================================================
 * CALCULATE SHIPPING RATE
 * ============================================================
 *
 * This is about the courier's actual logistics cost.
 *
 * It must remain separate from Niirola's
 * customer-facing ShippingZone deliveryCharge.
 * ============================================================
 */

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

/*
 * ============================================================
 * SERVICEABILITY / LOCATION CLASSIFICATION
 * ============================================================
 *
 * Some courier providers can determine whether a destination
 * is serviceable and/or classify it into a courier zone.
 *
 * Examples:
 *
 * INSIDE_DHAKA
 * DHAKA_SUBURBAN
 * OUTSIDE_DHAKA
 *
 * Niirola does NOT hardcode this geography.
 *
 * The provider is responsible for determining it whenever
 * the provider API supports this capability.
 * ============================================================
 */

export type ShippingServiceabilityZone = 'INSIDE_DHAKA' | 'DHAKA_SUBURBAN' | 'OUTSIDE_DHAKA';

export interface CheckServiceabilityPayload {
  destination: ShippingAddress;
}

export interface CheckServiceabilityResult {
  success: boolean;

  providerCode: CourierProviderCode;

  /**
   * Whether this courier can deliver to the destination.
   */
  serviceable: boolean;

  /**
   * Courier/provider-derived location category.
   *
   * This is NOT supplied by the customer.
   */
  zoneType?: ShippingServiceabilityZone;

  estimatedDeliveryDays?: string;

  message?: string;

  rawResponse?: unknown;
}

/*
 * ============================================================
 * SHIPMENT RECONCILIATION
 * ============================================================
 *
 * Used after an ambiguous provider failure.
 *
 * Example:
 *
 * Niirola sends createShipment()
 *        ↓
 * Courier receives request
 *        ↓
 * Network timeout occurs
 *        ↓
 * Niirola does not know whether shipment was created
 *
 * Before trying another courier, the assignment service
 * can use this capability to determine whether the original
 * courier already created the shipment.
 *
 * Provider adapters own the provider-specific implementation.
 * ============================================================
 */

export interface ReconcileShipmentPayload {
  /**
   * Niirola order ID.
   */
  orderId: string;

  /**
   * Merchant reference sent during shipment creation.
   */
  reference?: string;

  /**
   * Known provider-side identifiers, when available.
   */
  shipmentId?: string;

  consignmentId?: string;

  trackingNumber?: string;
}

export interface ReconcileShipmentResult {
  /**
   * Whether reconciliation completed successfully.
   */
  success: boolean;

  providerCode: CourierProviderCode;

  /**
   * Whether a shipment was found at the provider.
   */
  found: boolean;

  shipmentId?: string;

  consignmentId?: string;

  trackingNumber?: string;

  trackingUrl?: string;

  status?: ShipmentStatus;

  providerStatus?: string;

  rawResponse?: unknown;

  message?: string;
}

/*
 * ============================================================
 * WEBHOOK
 * ============================================================
 */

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

export interface ShippingProviderConfig {
  baseUrl?: string;

  apiKey?: string;

  apiSecret?: string;

  username?: string;

  password?: string;

  clientId?: string;

  clientSecret?: string;

  accessToken?: string;

  storeId?: string;

  environment?: 'sandbox' | 'production';
}
/*
 * ============================================================
 * SHIPPING PROVIDER
 * ============================================================
 */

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
   * Optional serviceability capability.
   *
   * Not every courier provider exposes an API for
   * destination classification.
   *
   * Providers that support it should implement this method.
   *
   * Providers that do not support it can simply omit it.
   */
  checkServiceability?: (payload: CheckServiceabilityPayload) => Promise<CheckServiceabilityResult>;

  /**
   * Optional shipment reconciliation capability.
   *
   * This should be implemented when the provider supports
   * searching/retrieving a shipment using a merchant reference
   * or another reliable provider-side identifier.
   *
   * Providers that do not support reconciliation can omit it.
   *
   * IMPORTANT:
   *
   * The assignment service must NOT assume that an omitted
   * reconciliation capability means the provider definitely
   * did not create the shipment.
   */
  reconcileShipment?: (payload: ReconcileShipmentPayload) => Promise<ReconcileShipmentResult>;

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
