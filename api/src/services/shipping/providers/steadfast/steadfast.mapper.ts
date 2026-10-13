
import type {
  CreateShipmentPayload,
  ShippingAddress,
} from '../../shipping-provider';

import { normalizeBdPhone } from '../../../../utils/bd-phone';

export interface SteadfastCreateOrderRequest {
  invoice: string;
  recipient_name: string;
  recipient_phone: string;
  recipient_address: string;
  cod_amount: number;
  note?: string;
  item_description?: string;
  total_lot?: number;
  delivery_type: 0;
}

export interface SteadfastConsignment {
  consignment_id?: string | number;
  invoice?: string;
  tracking_code?: string;
  status?: string;
  delivery_status?: string;
  cod_amount?: number | string;
  delivery_charge?: number | string;
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
}

export interface SteadfastCreateOrderResponse {
  status?: number;
  message?: string;
  consignment?: SteadfastConsignment;
  [key: string]: unknown;
}

export interface SteadfastStatusResponse {
  status?: number;
  delivery_status?: string;
  message?: string;
  [key: string]: unknown;
}

const MAX_NAME_LENGTH = 100;
const MAX_ADDRESS_LENGTH = 250;

export function buildSteadfastRecipientAddress(
  address: ShippingAddress,
): string {
  return [
    address.addressLine,
    address.areaName,
    address.parentLocationName,
    address.districtName,
    address.divisionName,
    address.postalCode,
  ]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join(', ')
    .slice(0, MAX_ADDRESS_LENGTH)
    .trim();
}

export function mapCreateShipmentToSteadfast(
  payload: CreateShipmentPayload,
): SteadfastCreateOrderRequest {
  if (!payload.orderId?.trim()) {
    throw new Error('STEADFAST_ORDER_ID_REQUIRED');
  }

  const recipientName = payload.recipient.name?.trim();

  if (!recipientName || recipientName.length < 2) {
    throw new Error('STEADFAST_RECIPIENT_NAME_INVALID');
  }

  if (!payload.recipient.phone?.trim()) {
    throw new Error('STEADFAST_RECIPIENT_PHONE_REQUIRED');
  }

  const recipientPhone = normalizeBdPhone(payload.recipient.phone);

  if (!recipientPhone) {
    throw new Error('STEADFAST_RECIPIENT_PHONE_INVALID');
  }

  const recipientAddress = buildSteadfastRecipientAddress(
    payload.recipient,
  );

  if (recipientAddress.length < 5) {
    throw new Error('STEADFAST_RECIPIENT_ADDRESS_INVALID');
  }

  if (
    !Number.isFinite(payload.codAmount) ||
    payload.codAmount < 0
  ) {
    throw new Error('STEADFAST_COD_AMOUNT_INVALID');
  }

  if (
    !Number.isFinite(payload.amount) ||
    payload.amount < 0
  ) {
    throw new Error('STEADFAST_ORDER_AMOUNT_INVALID');
  }

  const codAmount = payload.isCOD ? payload.codAmount : 0;

  const totalQuantity = payload.items.reduce((total, item) => {
    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      throw new Error('STEADFAST_ITEM_QUANTITY_INVALID');
    }

    return total + item.quantity;
  }, 0);

  const itemDescription = payload.items
    .map((item) => `${item.name} x${item.quantity}`)
    .join(', ')
    .slice(0, 500);

  /*
   * Steadfast accepts an invoice reference.
   * Niirola's order ID is used as that reference.
   *
   * Do not assume this alone provides idempotency.
   */
  return {
    invoice: payload.orderId.trim(),
    recipient_name: recipientName.slice(0, MAX_NAME_LENGTH),
    recipient_phone: recipientPhone,
    recipient_address: recipientAddress,
    cod_amount: codAmount,
    item_description: itemDescription || 'Niirola order',
    total_lot: Math.max(totalQuantity, 1),
    delivery_type: 0,
  };
}

export function mapSteadfastStatus(
  providerStatus: string,
): 'pending' | 'created' | 'picked_up' | 'in_transit' |
  'out_for_delivery' | 'delivered' | 'cancelled' |
  'returned' | 'failed' {
  const status = providerStatus
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

  switch (status) {
    case 'pending':
    case 'in_review':
    case 'unknown':
    case 'unknown_approval_pending':
      return 'pending';

    case 'created':
    case 'booked':
      return 'created';

    case 'pickup_requested':
    case 'picked':
    case 'picked_up':
    case 'pickedup':
      return 'picked_up';

    case 'in_transit':
    case 'transit':
    case 'at_hub':
    case 'received_at_hub':
      return 'in_transit';

    case 'out_for_delivery':
    case 'out_delivery':
      return 'out_for_delivery';

    case 'delivered':
    case 'delivered_approval_pending':
      return 'delivered';

    case 'cancelled':
    case 'canceled':
    case 'cancelled_approval_pending':
      return 'cancelled';

    case 'returned':
    case 'partial_delivered':
    case 'partial_delivered_approval_pending':
      return 'returned';

    case 'failed':
    case 'hold':
      return 'failed';

    default:
      return 'created';
  }
}
