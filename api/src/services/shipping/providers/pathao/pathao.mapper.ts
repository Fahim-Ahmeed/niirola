import type { CreateShipmentPayload, ShippingAddress } from '../../shipping-provider';

import { pathaoLocation } from './pathao.location';

/* -------------------------------------------------------------------------- */
/* PATHAO REQUEST TYPES                                                       */
/* -------------------------------------------------------------------------- */

export interface PathaoCreateOrderRequest {
  store_id: number;

  merchant_order_id: string;

  recipient_name: string;
  recipient_phone: string;
  recipient_address: string;

  delivery_type: number;
  item_type: number;

  special_instruction: string;

  item_quantity: number;
  item_weight: string;
  item_description: string;

  amount_to_collect: number;
}

/* -------------------------------------------------------------------------- */
/* PATHAO RESPONSE TYPES                                                      */
/* -------------------------------------------------------------------------- */

export interface PathaoCreateOrderResponse {
  message?: string;

  data?: {
    consignment_id?: string;
    merchant_order_id?: string;
    order_status?: string;
    delivery_fee?: number;
    tracking_code?: string;
  };

  [key: string]: unknown;
}

/* -------------------------------------------------------------------------- */
/* ADDRESS MAPPER                                                             */
/* -------------------------------------------------------------------------- */

/**
 * Converts Niirola's canonical address into the complete
 * free-form address expected by Pathao.
 *
 * The actual address normalization is centralized inside
 * pathao.location.ts.
 *
 * Niirola hierarchy:
 *
 * District
 *   ├── Upazila → Area
 *   └── Thana
 *
 * The resulting Pathao address contains the available
 * address components in this order:
 *
 * addressLine
 * → area
 * → upazila/thana
 * → district
 * → division
 * → postalCode
 *
 * IMPORTANT:
 *
 * This function does NOT resolve:
 *
 * - Pathao city
 * - Pathao zone
 * - Pathao area
 * - ISD
 * - Suburbs
 * - OSD
 *
 * Pathao resolves its operational delivery area from
 * the complete recipient address during order creation.
 */
export const buildPathaoRecipientAddress = (address: ShippingAddress): string => {
  const result = pathaoLocation.buildRecipientAddress({
    addressLine: address.addressLine,

    areaName: address.areaName,

    parentLocationName: address.parentLocationName,

    parentLocationType: address.parentLocationType,

    districtName: address.districtName,

    divisionName: address.divisionName,

    postalCode: address.postalCode,
  });

  return result.recipientAddress;
};

/* -------------------------------------------------------------------------- */
/* CREATE ORDER MAPPER                                                        */
/* -------------------------------------------------------------------------- */

/**
 * Converts Niirola's normalized shipment payload into
 * Pathao's create-order request.
 *
 * Provider-specific fields stay inside this mapper.
 */
export const mapCreateShipmentToPathao = (
  payload: CreateShipmentPayload,
  storeId: number,
): PathaoCreateOrderRequest => {
  if (!Number.isInteger(storeId) || storeId <= 0) {
    throw new Error('Invalid Pathao store ID');
  }

  if (!payload.orderId) {
    throw new Error('Shipment order ID is required');
  }

  if (!payload.recipient.name?.trim()) {
    throw new Error('Recipient name is required');
  }

  if (!payload.recipient.phone?.trim()) {
    throw new Error('Recipient phone is required');
  }

  const itemDescription = payload.items.map((item) => `${item.name} x${item.quantity}`).join(', ');

  /**
   * Niirola stores parcel weight in grams.
   *
   * Pathao expects kilograms.
   */
  const weightInKg = payload.weight / 1000;

  if (!Number.isFinite(weightInKg) || weightInKg <= 0) {
    throw new Error('Parcel weight must be greater than 0');
  }

  const recipientAddress = buildPathaoRecipientAddress(payload.recipient);

  /**
   * Pathao expects the amount it should collect from
   * the recipient.
   *
   * This is intentionally NOT calculated from:
   *
   * - ShippingZone.deliveryCharge
   * - ShippingRate
   * - Courier delivery fee
   *
   * Niirola's checkout/order payment calculation is
   * responsible for determining the actual COD amount.
   */
  const amountToCollect = payload.isCOD ? payload.codAmount : 0;

  if (!Number.isFinite(amountToCollect) || amountToCollect < 0) {
    throw new Error('Invalid COD collection amount');
  }

  return {
    store_id: storeId,

    merchant_order_id: payload.orderId,

    recipient_name: payload.recipient.name.trim(),

    recipient_phone: payload.recipient.phone.trim(),

    recipient_address: recipientAddress,

    /**
     * Pathao standard delivery.
     */
    delivery_type: 48,

    /**
     * Pathao parcel item.
     */
    item_type: 2,

    special_instruction: '',

    item_quantity: payload.items.reduce((total, item) => total + item.quantity, 0),

    /**
     * Pathao expects kilograms.
     *
     * Keep the string representation because that is the
     * provider request contract.
     */
    item_weight: weightInKg.toString(),

    item_description: itemDescription || 'Niirola order',

    amount_to_collect: amountToCollect,
  };
};

/* -------------------------------------------------------------------------- */
/* RESPONSE MAPPER                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Extracts the useful fields from Pathao's
 * create-order response.
 */
export const mapPathaoCreateOrderResponse = (
  response: PathaoCreateOrderResponse,
  orderId: string,
) => {
  const data = response.data;

  if (!data) {
    throw new Error('Pathao returned an invalid create shipment response');
  }
const consignmentId = data.consignment_id?.trim();
const trackingNumber = data.tracking_code?.trim();

if (!consignmentId && !trackingNumber) {
  throw new Error('Pathao returned no shipment identifier');
}
  return {
  shipmentId: data.merchant_order_id ?? orderId,
  consignmentId,
  trackingNumber: trackingNumber ?? consignmentId,
  shippingCost:
    typeof data.delivery_fee === 'number'
      ? data.delivery_fee
      : undefined,
  message: response.message ?? 'Pathao shipment created successfully',
};
};

/* -------------------------------------------------------------------------- */
/* ERROR MAPPER                                                              */
/* -------------------------------------------------------------------------- */

export const extractPathaoErrorMessage = (
  body: PathaoCreateOrderResponse,
  statusCode: number,
): string => {
  if (typeof body.message === 'string') {
    return `Pathao API error: ${body.message}`;
  }

  return `Pathao API request failed with status ${statusCode}`;
};
