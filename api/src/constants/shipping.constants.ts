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
  'pending',
  'created',
  'picked_up',
  'in_transit',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'returned',
  'failed',
];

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
  pending: ['created', 'cancelled', 'failed'],
  created: ['picked_up', 'cancelled', 'failed'],
  picked_up: ['in_transit', 'failed', 'returned'],
  in_transit: ['out_for_delivery', 'failed', 'returned'],
  out_for_delivery: ['delivered', 'failed', 'returned'],
  delivered: [],
  cancelled: [],
  returned: [],
  failed: [],
};
