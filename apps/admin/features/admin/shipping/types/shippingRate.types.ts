
export interface ShippingRateCourier {
  _id: string;
  name: string;
  code: string;
  isActive?: boolean;
}

export interface ShippingRateZone {
  _id: string;
  name: string;
  type: 'INSIDE_DHAKA' | 'DHAKA_SUBURBAN' | 'OUTSIDE_DHAKA';
  deliveryCharge?: number;
  estimatedDeliveryDays?: {
    minDays: number;
    maxDays: number;
  };
  isActive?: boolean;
}

export interface ShippingRate {
  _id: string;
  courierProvider: string | ShippingRateCourier;
  shippingZone: string | ShippingRateZone;
  minWeight: number;
  maxWeight: number;
  baseCost: number;
  additionalWeightStep?: number;
  additionalWeightCost?: number;
  codFeePercent: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ShippingRateFilters {
  courierProviderId?: string;
  shippingZoneId?: string;
  isActive?: boolean;
}

export interface CreateShippingRatePayload {
  courierProviderId: string;
  shippingZoneId: string;
  minWeight: number;
  maxWeight: number;
  baseCost: number;
  additionalWeightStep?: number;
  additionalWeightCost?: number;
  codFeePercent?: number;
  isActive?: boolean;
}

export interface UpdateShippingRatePayload {
  courierProviderId?: string;
  shippingZoneId?: string;
  minWeight?: number;
  maxWeight?: number;
  baseCost?: number;
  additionalWeightStep?: number | null;
  additionalWeightCost?: number | null;
  codFeePercent?: number;
  isActive?: boolean;
}

export interface ToggleShippingRateStatusPayload {
  isActive: boolean;
}

export interface ShippingRatesResponse {
  success: boolean;
  data: ShippingRate[];
  message?: string;
}

export interface ShippingRateResponse {
  success: boolean;
  data: ShippingRate;
  message?: string;
}
