export type CourierProviderCode = 'PATHAO' | 'STEADFAST' | 'REDX' | 'PAPERFLY';

export type ShipmentStatus =
  | 'pending'
  | 'created'
  | 'picked_up'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'returned'
  | 'failed';

export type ShipmentSelectionMode = 'AUTO' | 'MANUAL';

export type ShipmentTrackingSource = 'SYSTEM' | 'ADMIN' | 'COURIER';

export type ShippingRateSource = 'CONFIGURED' | 'PROVIDER_API';

export type ShippingCurrency = 'BDT';

export interface ShipmentTrackingHistory {
  status: ShipmentStatus;
  providerStatus?: string;
  source: ShipmentTrackingSource;
  note?: string;
  timestamp: Date;
  providerEventId?: string;
}

export interface ShipmentSelection {
  mode: ShipmentSelectionMode;
  score?: number;
  reason?: string;
}

export interface CourierCapabilities {
  createShipment: boolean;
  tracking: boolean;
  webhook: boolean;
  rateCalculation: boolean;
  cancellation: boolean;
}
