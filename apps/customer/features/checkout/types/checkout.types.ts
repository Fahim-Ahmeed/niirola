/*
 * ============================================================
 * CHECKOUT PAYMENT METHOD
 * ============================================================
 */

export type CheckoutPaymentMethod = "COD" | "SSLCOMMERZ" | "BKASH";

/*
 * ============================================================
 * BUY NOW PAYLOAD
 * ============================================================
 */

export interface CheckoutBuyNowPayload {
  productId: string;

  variantId: string;

  quantity: number;
}

/*
 * ============================================================
 * CHECKOUT PAYLOAD
 * ============================================================
 *
 * Customer sends only:
 *
 * - addressId
 * - paymentMethod
 * - optional buyNow
 *
 * Financial values are never sent from the frontend.
 * ============================================================
 */

export interface CheckoutPayload {
  addressId: string;

  paymentMethod: CheckoutPaymentMethod;

  buyNow?: CheckoutBuyNowPayload;
}

/*
 * ============================================================
 * CHECKOUT ORDER ITEM
 * ============================================================
 */

export interface CheckoutPreviewItem {
  type: "PRODUCT";

  product: string;

  variant: string;

  name: string;

  sku: string;

  price: number;

  quantity: number;

  total: number;
}

/*
 * ============================================================
 * CHECKOUT SHIPPING ZONE
 * ============================================================
 *
 * Must match the server-authoritative checkout response.
 *
 * The backend currently returns:
 *
 * shippingZone: {
 *   id,
 *   type,
 *   name,
 *   deliveryCharge,
 *   estimatedDelivery: {
 *     minDays,
 *     maxDays
 *   }
 * }
 * ============================================================
 */

export type CheckoutShippingZoneType = "INSIDE_DHAKA" | "DHAKA_SUBURBAN" | "OUTSIDE_DHAKA";

export interface CheckoutPreviewShippingZone {
  id: string;

  type: CheckoutShippingZoneType;

  name: string;

  deliveryCharge: number;

  estimatedDelivery: {
    minDays: number;

    maxDays: number;
  };
}

/*
 * ============================================================
 * CHECKOUT COD ADVANCE
 * ============================================================
 */

export interface CheckoutPreviewCodAdvance {
  required: boolean;

  amount: number;

  codAmount: number;
}

/*
 * ============================================================
 * CHECKOUT FREE DELIVERY
 * ============================================================
 */

export interface CheckoutPreviewFreeDelivery {
  eligible: boolean;
}

/*
 * ============================================================
 * CHECKOUT PREVIEW
 * ============================================================
 *
 * Server-authoritative quote used by the checkout UI.
 *
 * These values are DISPLAY values only.
 *
 * They must never be sent back to the server as checkout input.
 * ============================================================
 */

export interface CheckoutPreview {
  items: CheckoutPreviewItem[];

  subtotal: number;

  discountAmount: number;

  shippingZone: CheckoutPreviewShippingZone;

  standardShippingCharge: number;

  customerShippingCharge: number;

  freeDelivery: CheckoutPreviewFreeDelivery;

  totalAmount: number;

  paymentMethod: CheckoutPaymentMethod;

  codAdvance: CheckoutPreviewCodAdvance;
}

/*
 * ============================================================
 * CHECKOUT PREVIEW RESPONSE
 * ============================================================
 */

export interface CheckoutPreviewResponse {
  success: boolean;

  message: string;

  data: CheckoutPreview;
}

/*
 * ============================================================
 * CREATE CHECKOUT RESPONSE
 * ============================================================
 *
 * Keep this flexible for now because the actual Order model
 * contains more fields than the checkout preview.
 *
 * If the existing project already has a dedicated Order type,
 * this can later be replaced with that exact type.
 * ============================================================
 */

export interface CheckoutResponse {
  success: boolean;

  message: string;

  data: {
    _id: string;

    status: string;

    paymentMethod: CheckoutPaymentMethod;

    subtotal: number;

    discountAmount: number;

    customerShippingCharge: number;

    totalAmount: number;

    advanceAmount: number;

    paidAmount: number;

    codAmount: number;
  };
}
