export interface BuyNowPayload {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface CheckoutPayload {
  addressId: string;
  buyNow?: BuyNowPayload;
}

export interface CheckoutOrderItem {
  product: string;
  variant: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
}

export interface CheckoutShippingAddress {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  addressLine: string;
  postalCode?: string;
}

export interface CheckoutOrder {
  _id: string;
  user: string;

  items: CheckoutOrderItem[];

  shippingAddress: CheckoutShippingAddress;

  shippingZone: "INSIDE_DHAKA" | "OUTSIDE_DHAKA";

  deliveryCharge: number;

  estimatedDeliveryDays: string;

  subtotal: number;

  totalAmount: number;

  status: string;

  createdAt?: string;
  updatedAt?: string;
}

export interface CheckoutResponse {
  success: boolean;
  message: string;
  data: CheckoutOrder;
}
