
export type CustomerStatus = 'active' | 'inactive' | 'all';

export interface CustomerProfileImage {
  mediaId?: string;
  url: string;
  publicId?: string;
  source: 'google' | 'uploaded' | 'default';
}

export interface CustomerAuthentication {
  google: boolean;
  password: boolean;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  role: 'customer';
  profileImage: CustomerProfileImage | null;
  isEmailVerified: boolean;
  isActive: boolean;
  authentication: CustomerAuthentication;
  createdAt: string;
  updatedAt: string;
}

export interface GetCustomersParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: CustomerStatus;
}

export interface CustomerPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CustomerListResponse {
  items: Customer[];
  pagination: CustomerPagination;
}

export interface CustomerLastOrder {
  id: string;
  orderNumber: string;

  status:
    | 'pending'
    | 'confirmed'
    | 'processing'
    | 'shipped'
    | 'out_for_delivery'
    | 'delivered'
    | 'cancelled';

  totalAmount: number;
  createdAt: string;
}

export interface CustomerStatistics {
  totalOrders: number;
  totalSpent: number;
  lastOrder: CustomerLastOrder | null;
}

export interface CustomerAddress {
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
  label: 'Home' | 'Office' | 'Other';
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerOrderItem {
  product: string;
  variant: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
}

export interface CustomerOrder {
  _id: string;
  orderNumber: string;

  items: CustomerOrderItem[];

  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;

  status:
    | 'pending'
    | 'confirmed'
    | 'processing'
    | 'shipped'
    | 'out_for_delivery'
    | 'delivered'
    | 'cancelled';

  trackingNumber: string | null;
  carrier: string | null;

  createdAt: string;
  updatedAt: string;
}

export interface CustomerDetails {
  customer: Customer;
  statistics: CustomerStatistics;
  addresses: CustomerAddress[];
  orders: CustomerOrder[];
}

