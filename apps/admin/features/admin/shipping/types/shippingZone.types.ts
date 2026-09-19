export type ShippingZoneType = 'INSIDE_DHAKA' | 'DHAKA_SUBURBAN' | 'OUTSIDE_DHAKA';

export interface ShippingZone {
  _id: string;

  name: string;

  type: ShippingZoneType;

  deliveryCharge: number;

  estimatedDelivery: {
    minDays: number;
    maxDays: number;
  };

  isActive: boolean;

  createdAt: string;

  updatedAt: string;
}

export interface CreateShippingZoneInput {
  name: string;

  type: ShippingZoneType;

  deliveryCharge: number;

  estimatedDelivery: {
    minDays: number;
    maxDays: number;
  };

  isActive?: boolean;
}

export interface UpdateShippingZoneInput {
  name?: string;

  deliveryCharge?: number;

  estimatedDelivery?: {
    minDays: number;
    maxDays: number;
  };

  isActive?: boolean;
}

export interface ShippingZonesResponse {
  success: boolean;

  data: ShippingZone[];
}

export interface ShippingZoneResponse {
  success: boolean;

  data: ShippingZone;
}

export interface DeleteShippingZoneResponse {
  success: boolean;

  data: {
    success: boolean;

    deletedZoneId: string;
  };
}
