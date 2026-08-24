export type AddressLabel = "Home" | "Office" | "Other";

export interface Address {
  _id: string;
  user: string;

  firstName: string;
  lastName: string;
  email: string;
  phone: string;

  division: string;
  district: string;
  area: string;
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
  phone: string;
  division: string;
  district: string;
  area: string;
  addressLine: string;
  postalCode?: string;
  label: AddressLabel;
  isDefault?: boolean;
}

export interface UpdateAddressPayload {
  firstName?: string;
  lastName?: string;
  phone?: string;
  division?: string;
  district?: string;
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
