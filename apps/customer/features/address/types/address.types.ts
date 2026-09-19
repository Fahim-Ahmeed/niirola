import type { ParentLocationType } from "@/features/location/types/location.types";

export type AddressLabel = "Home" | "Office" | "Other";

export interface Address {
  _id: string;

  user: string;

  firstName: string;
  lastName: string;
  email: string;
  phone: string;

  district: string;
  districtName: string;

  parentLocation: string;
  parentLocationType: ParentLocationType;
  parentLocationName: string;

  area: string | null;
  areaName: string | null;

  addressLine: string;
  postalCode?: string;

  label: AddressLabel;
  isDefault: boolean;

  createdAt: string;
  updatedAt: string;
}

export interface CreateAddressPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;

  district: string;

  parentLocation: string;

  /**
   * Required for UPAZILA.
   * Not sent for THANA.
   */
  area?: string;

  addressLine: string;
  postalCode?: string;

  label: AddressLabel;

  isDefault?: boolean;
}

export interface UpdateAddressPayload {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;

  district?: string;

  parentLocation?: string;

  /**
   * Required when changing an UPAZILA address.
   * Omitted for THANA addresses.
   */
  area?: string;

  addressLine?: string;
  postalCode?: string;

  label?: AddressLabel;

  isDefault?: boolean;
}

export interface GetAddressesResponse {
  success: boolean;
  data: Address[];
}

export interface GetAddressResponse {
  success: boolean;
  data: Address;
}

export interface CreateAddressResponse {
  success: boolean;
  message: string;
  data: Address;
}

export interface UpdateAddressResponse {
  success: boolean;
  message: string;
  data: Address;
}

export interface DeleteAddressResponse {
  success: boolean;
  message: string;
  data: Address;
}

export interface SetDefaultAddressResponse {
  success: boolean;
  message: string;
  data: Address;
}
