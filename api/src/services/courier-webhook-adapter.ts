import crypto from 'crypto';

import type {
  CourierWebhookPayload,
  NormalizedCourierWebhookInput,
} from '../validators/courier-webhook.validators';

import type { CourierProviderWebhookData } from '../types/courier-provider.types';

export interface CourierWebhookAdapterContext {
  courierProvider: CourierProviderWebhookData;
  payload: CourierWebhookPayload;
  headers: Record<string, string | string[] | undefined>;
}

export interface CourierWebhookAdapter {
  normalize(context: CourierWebhookAdapterContext): NormalizedCourierWebhookInput;
}

/* -------------------------------------------------------------------------- */
/* Generic Adapter                                                            */
/* -------------------------------------------------------------------------- */

export class GenericCourierWebhookAdapter implements CourierWebhookAdapter {
  normalize(context: CourierWebhookAdapterContext): NormalizedCourierWebhookInput {
    const payload = context.payload;

    const eventId = payload.eventId;
    const eventType = payload.eventType;
    const status = payload.status;

    if (typeof eventId !== 'string' || !eventId.trim()) {
      throw new Error('Webhook event ID could not be resolved');
    }

    if (typeof eventType !== 'string' || !eventType.trim()) {
      throw new Error('Webhook event type could not be resolved');
    }

    if (typeof status !== 'string' || !status.trim()) {
      throw new Error('Webhook status could not be resolved');
    }

    return {
      eventId: eventId.trim(),

      eventType: eventType.trim(),

      trackingNumber:
        typeof payload.trackingNumber === 'string' ? payload.trackingNumber.trim() : undefined,

      courierReference:
        typeof payload.courierReference === 'string' ? payload.courierReference.trim() : undefined,

      status: status as NormalizedCourierWebhookInput['status'],

      note: typeof payload.note === 'string' ? payload.note.trim() : undefined,

      occurredAt: payload.occurredAt ? new Date(String(payload.occurredAt)) : undefined,

      failureReason:
        typeof payload.failureReason === 'string' ? payload.failureReason.trim() : undefined,
    };
  }
}

/* -------------------------------------------------------------------------- */
/* Pathao Adapter                                                             */
/* -------------------------------------------------------------------------- */

const PATHAO_STATUS_MAP: Record<string, NormalizedCourierWebhookInput['status']> = {
  created: 'created',

  'pickup requested': 'created',

  'assigned for pickup': 'created',

  pickup: 'picked_up',

  'at the sorting hub': 'in_transit',

  'in transit': 'in_transit',

  'received at last mile hub': 'in_transit',

  'assigned for delivery': 'out_for_delivery',

  delivered: 'delivered',

  'pickup failed': 'failed',

  'pickup cancelled': 'cancelled',

  cancelled: 'cancelled',

  return: 'returned',

  'paid return': 'returned',

  'returned to merchant': 'returned',

  'return in transit': 'returned',

  'delivery failed': 'failed',

  'on hold': 'failed',
};

const normalizePathaoStatus = (value: string): NormalizedCourierWebhookInput['status'] => {
  const normalized = value.trim().toLowerCase().replace(/_/g, ' ').replace(/\s+/g, ' ');

  const mappedStatus = PATHAO_STATUS_MAP[normalized];

  if (!mappedStatus) {
    throw new Error(`Unsupported Pathao order status: ${value}`);
  }

  return mappedStatus;
};

const createPathaoEventId = ({
  consignmentId,
  merchantOrderId,
  event,
  statusSlug,
  updatedAt,
}: {
  consignmentId?: string;
  merchantOrderId?: string;
  event: string;
  statusSlug?: string;
  updatedAt?: string;
}) => {
  /**
   * Pathao does not provide a dedicated event ID
   * in the webhook payload.
   *
   * Therefore we create a deterministic ID from
   * stable event fields.
   *
   * Same Pathao event retry → same event ID.
   */
  const source = [
    consignmentId ?? '',
    merchantOrderId ?? '',
    event,
    statusSlug ?? '',
    updatedAt ?? '',
  ].join('|');

  const hash = crypto.createHash('sha256').update(source, 'utf8').digest('hex');

  return `PATHAO:${hash}`;
};

export class PathaoCourierWebhookAdapter implements CourierWebhookAdapter {
  normalize(context: CourierWebhookAdapterContext): NormalizedCourierWebhookInput {
    const payload = context.payload;

    const event = payload.event;

    if (typeof event !== 'string' || !event.trim()) {
      throw new Error('Pathao webhook event could not be resolved');
    }

    /**
     * Pathao handshake is handled separately
     * by the middleware/controller.
     *
     * It should never reach this adapter.
     */
    if (event === 'webhook_integration') {
      throw new Error(
        'Pathao webhook integration handshake cannot be processed as a delivery event',
      );
    }

    const consignmentId =
      typeof payload.consignment_id === 'string' ? payload.consignment_id.trim() : undefined;

    const merchantOrderId =
      typeof payload.merchant_order_id === 'string' ? payload.merchant_order_id.trim() : undefined;

    const orderStatus =
      typeof payload.order_status === 'string' ? payload.order_status.trim() : undefined;

    const orderStatusSlug =
      typeof payload.order_status_slug === 'string' ? payload.order_status_slug.trim() : undefined;

    const updatedAt =
      typeof payload.updated_at === 'string' ? payload.updated_at.trim() : undefined;

    if (!consignmentId) {
      throw new Error('Pathao consignment ID could not be resolved');
    }

    if (!orderStatus && !orderStatusSlug) {
      throw new Error('Pathao order status could not be resolved');
    }

    const status = normalizePathaoStatus(orderStatusSlug || orderStatus!);

    const eventId = createPathaoEventId({
      consignmentId,
      merchantOrderId,
      event: event.trim(),
      statusSlug: orderStatusSlug || orderStatus,
      updatedAt,
    });

    let occurredAt: Date | undefined;

    if (updatedAt) {
      const parsedDate = new Date(updatedAt);

      if (Number.isNaN(parsedDate.getTime())) {
        throw new Error('Invalid Pathao webhook updated_at value');
      }

      occurredAt = parsedDate;
    }

    const failureStatuses = new Set(['failed', 'cancelled', 'returned']);

    return {
      eventId,

      eventType: event.trim(),

      /**
       * Pathao consignment_id is the courier-side
       * shipment/tracking identifier.
       */
      trackingNumber: consignmentId,

      /**
       * merchant_order_id represents the merchant's
       * own order reference.
       */
      courierReference: merchantOrderId,

      status,

      /**
       * Keep Pathao's human-readable status as
       * tracking history note.
       */
      note: orderStatus,

      occurredAt,

      failureReason: failureStatuses.has(status) ? orderStatus : undefined,
    };
  }
}

/* -------------------------------------------------------------------------- */
/* Adapter Factory                                                            */
/* -------------------------------------------------------------------------- */

export const getCourierWebhookAdapter = (
  courierProvider: CourierProviderWebhookData,
): CourierWebhookAdapter => {
  const providerCode = courierProvider.code.toUpperCase();

  if (providerCode === 'GENERIC') {
    return new GenericCourierWebhookAdapter();
  }

  if (providerCode === 'PATHAO') {
    return new PathaoCourierWebhookAdapter();
  }

  throw new Error(`Webhook adapter is not configured for courier provider: ${providerCode}`);
};
