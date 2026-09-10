import type {
  CourierProviderCode,
  ShipmentStatus,
  ShipmentTrackingSource,
  ShipmentSelectionMode,
  ShippingRateSource,
} from '../types/shipping.types';

export const COURIER_PROVIDER_CODES: readonly CourierProviderCode[] = [
  'PATHAO',
  'STEADFAST',
  'REDX',
  'PAPERFLY',
] as const;

export const SHIPMENT_STATUSES: readonly ShipmentStatus[] = [
  'CREATED',
  'PICKED_UP',
  'IN_TRANSIT',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
  'RETURNED',
  'FAILED',
] as const;

export const SHIPMENT_SELECTION_MODES: readonly ShipmentSelectionMode[] = [
  'AUTO',
  'MANUAL',
] as const;

export const SHIPMENT_TRACKING_SOURCES: readonly ShipmentTrackingSource[] = [
  'SYSTEM',
  'ADMIN',
  'COURIER',
] as const;

export const SHIPPING_RATE_SOURCES: readonly ShippingRateSource[] = [
  'CONFIGURED',
  'PROVIDER_API',
] as const;

export const SHIPPING_CURRENCY = 'BDT' as const;

/**
 * Default weights used by the courier selection engine.
 * Total must always equal 100.
 */
export const DEFAULT_COURIER_SELECTION_WEIGHTS = {
  cost: 40,
  reliability: 30,
  speed: 20,
  priority: 10,
} as const;

export const COURIER_SELECTION_WEIGHT_TOTAL = 100 as const;

/**
 * Valid forward shipment status transitions.
 */
export const SHIPMENT_STATUS_TRANSITIONS: Readonly<
  Record<ShipmentStatus, readonly ShipmentStatus[]>
> = {
  CREATED: ['PICKED_UP', 'CANCELLED', 'FAILED'],

  PICKED_UP: ['IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED'],

  IN_TRANSIT: ['OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED'],

  OUT_FOR_DELIVERY: ['DELIVERED', 'FAILED'],

  DELIVERED: ['RETURNED'],

  CANCELLED: [],

  RETURNED: [],

  FAILED: ['CREATED', 'CANCELLED'],
} as const;
