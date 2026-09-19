export type ShippingPolicyThresholdBasedOn = 'SUBTOTAL' | 'DISCOUNTED_SUBTOTAL';

export type CodAdvanceType = 'FIXED' | 'PERCENTAGE';

export type CodAdvanceShippingZone = 'INSIDE_DHAKA' | 'DHAKA_SUBURBAN' | 'OUTSIDE_DHAKA';

/* -------------------------------------------------------------------------- */
/*                              Policy Sections                               */
/* -------------------------------------------------------------------------- */

export interface FreeDeliveryPolicy {
  enabled: boolean;
  thresholdAmount: number;
  thresholdBasedOn: ShippingPolicyThresholdBasedOn;
}

export interface CodAdvancePolicy {
  enabled: boolean;
  shippingZones: CodAdvanceShippingZone[];
  type: CodAdvanceType;
  value: number;
}

/* -------------------------------------------------------------------------- */
/*                              Shipping Policy                               */
/* -------------------------------------------------------------------------- */

export interface ShippingPolicy {
  _id: string;
  name: string;
  isActive: boolean;

  freeDelivery: FreeDeliveryPolicy;
  codAdvance: CodAdvancePolicy;

  updatedBy?: string;

  createdAt: string;
  updatedAt: string;
}

/* -------------------------------------------------------------------------- */
/*                               Create Policy                                */
/* -------------------------------------------------------------------------- */

export interface CreateShippingPolicyInput {
  name: string;
  freeDelivery: FreeDeliveryPolicy;
  codAdvance: CodAdvancePolicy;
}

/* -------------------------------------------------------------------------- */
/*                                Edit Policy                                 */
/* -------------------------------------------------------------------------- */

export interface UpdateShippingPolicyInput {
  name?: string;
  freeDelivery?: FreeDeliveryPolicy;
  codAdvance?: CodAdvancePolicy;
}

/* -------------------------------------------------------------------------- */
/*                              Policy Status                                 */
/* -------------------------------------------------------------------------- */

export interface UpdateShippingPolicyStatusInput {
  isActive: boolean;
}

/* -------------------------------------------------------------------------- */
/*                                API Responses                               */
/* -------------------------------------------------------------------------- */

export interface ShippingPolicyResponse {
  success: boolean;
  message: string;
  data: ShippingPolicy;
}

export interface ShippingPoliciesResponse {
  success: boolean;
  message: string;
  data: ShippingPolicy[];
}
