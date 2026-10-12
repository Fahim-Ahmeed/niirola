import type { CreateShipmentPayload, ShippingAddress } from '../../shipping-provider';

import { normalizeBdPhone } from '../../../../utils/bd-phone';

import { pathaoLocation } from './pathao.location';

const PATHAO_MIN_WEIGHT_KG = 0.5;
const PATHAO_MAX_WEIGHT_KG = 10;

/*
 * Pathao create-order field constraints.
 * Verify against the current Pathao API contract before production.
 */
const PATHAO_NAME_MIN_LENGTH = 3;
const PATHAO_NAME_MAX_LENGTH = 100;
const PATHAO_ADDRESS_MIN_LENGTH = 10;
const PATHAO_ADDRESS_MAX_LENGTH = 220;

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

  /*
   * All of these run BEFORE any request is sent to Pathao, so a
   * failure here is a definite "booking not created".
   */
  const recipientName = payload.recipient.name?.trim() ?? '';

  if (!recipientName) {
    throw new Error('Recipient name is required');
  }

  if (recipientName.length < PATHAO_NAME_MIN_LENGTH) {
    throw new Error(`Recipient name must be at least ${PATHAO_NAME_MIN_LENGTH} characters`);
  }

  if (!payload.recipient.phone?.trim()) {
    throw new Error('Recipient phone is required');
  }

  const recipientPhone = normalizeBdPhone(payload.recipient.phone);

  if (!recipientPhone) {
    throw new Error('Recipient phone must be a valid Bangladeshi mobile number (01XXXXXXXXX)');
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

  if (weightInKg > PATHAO_MAX_WEIGHT_KG) {
    throw new Error(`Parcel weight exceeds Pathao limit of ${PATHAO_MAX_WEIGHT_KG}kg`);
  }

  const pathaoWeightKg = Math.max(weightInKg, PATHAO_MIN_WEIGHT_KG);

  const builtAddress = buildPathaoRecipientAddress(payload.recipient).trim();

  if (builtAddress.length < PATHAO_ADDRESS_MIN_LENGTH) {
    throw new Error(`Recipient address must be at least ${PATHAO_ADDRESS_MIN_LENGTH} characters`);
  }

  const recipientAddress = builtAddress.slice(0, PATHAO_ADDRESS_MAX_LENGTH);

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

    recipient_name: recipientName.slice(0, PATHAO_NAME_MAX_LENGTH),

    recipient_phone: recipientPhone,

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
    item_weight: pathaoWeightKg.toString(),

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
