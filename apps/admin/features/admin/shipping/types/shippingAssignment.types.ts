export const SHIPPING_ASSIGNMENT_MODES = ['AUTO', 'MANUAL'] as const;

export type ShippingAssignmentMode = (typeof SHIPPING_ASSIGNMENT_MODES)[number];

export interface ShippingAssignmentSettings {
  _id: string;
  mode: ShippingAssignmentMode;
  createdAt: string;
  updatedAt: string;
}

export interface ShippingAssignmentSettingsResponse {
  success: boolean;
  data: ShippingAssignmentSettings;
}

export interface UpdateShippingAssignmentResponse {
  success: boolean;
  message: string;
  data: ShippingAssignmentSettings;
}

export interface UpdateShippingAssignmentPayload {
  mode: ShippingAssignmentMode;
}
