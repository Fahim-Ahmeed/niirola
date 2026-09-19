export type ShippingZoneLocationType = 'DISTRICT' | 'UPAZILA' | 'THANA';

export interface ShippingZoneLocationRule {
  _id: string;

  shippingZone: {
    _id: string;
    name: string;
    type: 'INSIDE_DHAKA' | 'DHAKA_SUBURBAN' | 'OUTSIDE_DHAKA';
  };

  locationType: ShippingZoneLocationType;

  location: {
    _id: string;
    name: string;
  };

  locationModel: 'District' | 'Upazila';

  isActive: boolean;

  createdAt: string;
  updatedAt: string;
}

export interface ShippingZoneLocationRulesResponse {
  success: boolean;
  data: ShippingZoneLocationRule[];
}

export interface ShippingZoneLocationRuleResponse {
  success: boolean;
  data: ShippingZoneLocationRule;
}

export interface CreateShippingZoneLocationRuleInput {
  shippingZoneId: string;
  locationType: ShippingZoneLocationType;
  locationId: string;
  isActive?: boolean;
}

export interface UpdateShippingZoneLocationRuleInput {
  shippingZoneId?: string;
  locationType?: ShippingZoneLocationType;
  locationId?: string;
  isActive?: boolean;
}

export interface MoveShippingZoneLocationRuleInput {
  targetShippingZoneId: string;
}

export interface ToggleShippingZoneLocationRuleInput {
  isActive: boolean;
}

export interface DeleteShippingZoneLocationRuleResponse {
  success: boolean;
  data: {
    success: boolean;
    deletedRuleId: string;
  };
}
