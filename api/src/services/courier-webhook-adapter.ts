import crypto from 'crypto';

import type {
  CourierWebhookPayload,
  NormalizedCourierWebhookInput,
} from '../validators/courier-webhook.validators';

import type { CourierProviderWebhookData } from '../types/courier-provider.types';

/* =========================================================
 * ADAPTER CONTEXT
 * ========================================================= */

export interface CourierWebhookAdapterContext {
  courierProvider: CourierProviderWebhookData;
  payload: CourierWebhookPayload;
  headers: Record<string, string | string[] | undefined>;
}
export class UnsupportedCourierWebhookStatusError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnsupportedCourierWebhookStatusError';
  }
}
/* =========================================================
 * ADAPTER CONTRACT
 * =========================================================
 *
 * The adapter is responsible for:
 *
 * - provider-specific payload parsing
 * - provider-specific status normalization
 * - provider-specific identifier resolution
 * - provider-specific timestamp resolution
 *
 * Authentication / signature verification should happen
 * before normalization in the webhook middleware/provider
 * verification layer.
 * ========================================================= */

export interface CourierWebhookAdapter {
  normalize(context: CourierWebhookAdapterContext): NormalizedCourierWebhookInput;
}

/* =========================================================
 * SHIPMENT STATUS
 * ========================================================= */

const SHIPMENT_STATUSES = [
  'pending',
  'created',
  'picked_up',
  'in_transit',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'returned',
  'failed',
] as const;

type ShipmentStatus = (typeof SHIPMENT_STATUSES)[number];

/* =========================================================
 * STATUS VALIDATION
 * ========================================================= */

const isShipmentStatus = (value: string): value is ShipmentStatus => {
  return SHIPMENT_STATUSES.includes(value as ShipmentStatus);
};

/* =========================================================
 * GENERIC ADAPTER
 * =========================================================
 *
 * Generic providers are expected to already expose the
 * normalized webhook field names.
 *
 * Provider-specific authentication is NOT handled here.
 * ========================================================= */

export class GenericCourierWebhookAdapter implements CourierWebhookAdapter {
  normalize(context: CourierWebhookAdapterContext): NormalizedCourierWebhookInput {
    const payload = context.payload;

    const eventId = payload.eventId;
    const eventType = payload.eventType;
    const status = payload.status;

    /* =======================================================
     * REQUIRED FIELDS
     * ======================================================= */

    if (typeof eventId !== 'string' || !eventId.trim()) {
      throw new Error('Webhook event ID could not be resolved');
    }

    if (typeof eventType !== 'string' || !eventType.trim()) {
      throw new Error('Webhook event type could not be resolved');
    }

    if (typeof status !== 'string' || !status.trim()) {
      throw new Error('Webhook status could not be resolved');
    }

    const normalizedStatus = status.trim().toLowerCase();

    /**
     * Generic providers are expected to use our normalized
     * internal shipment status values.
     */
    if (!isShipmentStatus(normalizedStatus)) {
      throw new Error(`Unsupported webhook shipment status: ${status}`);
    }

    /* =======================================================
     * OCCURRED AT
     * ======================================================= */

    let occurredAt: Date | undefined;

    if (payload.occurredAt !== undefined) {
      const parsedDate = new Date(String(payload.occurredAt));

      if (Number.isNaN(parsedDate.getTime())) {
        throw new Error('Invalid webhook occurredAt value');
      }

      occurredAt = parsedDate;
    }

    /* =======================================================
     * NORMALIZED RESULT
     * ======================================================= */

    return {
      eventId: eventId.trim(),

      eventType: eventType.trim(),

      trackingNumber:
        typeof payload.trackingNumber === 'string'
          ? payload.trackingNumber.trim() || undefined
          : undefined,

      courierReference:
        typeof payload.courierReference === 'string'
          ? payload.courierReference.trim() || undefined
          : undefined,

      status: normalizedStatus,

      note: typeof payload.note === 'string' ? payload.note.trim() || undefined : undefined,

      occurredAt,

      failureReason:
        typeof payload.failureReason === 'string'
          ? payload.failureReason.trim() || undefined
          : undefined,
    };
  }
}

/* =========================================================
 * PATHAO STATUS MAP
 * ========================================================= */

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
    'order created': 'created',
  pending: 'created',
};

/* =========================================================
 * NORMALIZE PATHAO STATUS
 * ========================================================= */

const normalizePathaoStatus = (value: string): NormalizedCourierWebhookInput['status'] => {
  const normalized = value.trim().toLowerCase().replace(/_/g, ' ').replace(/\s+/g, ' ');

  const mappedStatus = PATHAO_STATUS_MAP[normalized];

   if (!mappedStatus) {
    throw new UnsupportedCourierWebhookStatusError(`Unsupported Pathao order status: ${value}`);
  }

  return mappedStatus;
};

/* =========================================================
 * PATHAO EVENT ID
 * =========================================================
 *
 * Pathao does not provide a dedicated webhook event ID.
 *
 * Therefore we create a deterministic identifier from the
 * stable event information available in the payload.
 *
 * Same webhook retry:
 *
 *   same source fields
 *        ↓
 *   same SHA-256 hash
 *        ↓
 *   same event ID
 *
 * This works with the webhook service's unique
 * courierProvider + eventId index.
 * ========================================================= */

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
  const source = [
    consignmentId ?? '',
    merchantOrderId ?? '',
    event.trim().toLowerCase(),
    statusSlug?.trim().toLowerCase() ?? '',
    updatedAt ?? '',
  ].join('|');

  const hash = crypto.createHash('sha256').update(source, 'utf8').digest('hex');

  return `PATHAO:${hash}`;
};

/* =========================================================
 * PATHAO ADAPTER
 * ========================================================= */

export class PathaoCourierWebhookAdapter implements CourierWebhookAdapter {
  normalize(context: CourierWebhookAdapterContext): NormalizedCourierWebhookInput {
    const payload = context.payload;

    /* =======================================================
     * EVENT
     * ======================================================= */

    const event = typeof payload.event === 'string' ? payload.event.trim() : '';

    if (!event) {
      throw new Error('Pathao webhook event could not be resolved');
    }

    const normalizedEvent = event.toLowerCase();

    /**
     * Pathao handshake is handled before this adapter.
     *
     * It must never be processed as a delivery webhook.
     */
    if (normalizedEvent === 'webhook_integration') {
      throw new Error(
        'Pathao webhook integration handshake cannot be processed as a delivery event',
      );
    }

    /* =======================================================
     * CONSIGNMENT
     * ======================================================= */

    const consignmentId =
      typeof payload.consignment_id === 'string' ? payload.consignment_id.trim() : undefined;

    if (!consignmentId) {
      throw new Error('Pathao consignment ID could not be resolved');
    }

    /* =======================================================
     * MERCHANT ORDER ID
     * ======================================================= */

    const merchantOrderId =
      typeof payload.merchant_order_id === 'string' ? payload.merchant_order_id.trim() : undefined;

    /* =======================================================
     * STATUS
     * ======================================================= */

    const orderStatus =
      typeof payload.order_status === 'string' ? payload.order_status.trim() : undefined;

    const orderStatusSlug =
      typeof payload.order_status_slug === 'string' ? payload.order_status_slug.trim() : undefined;

    if (!orderStatus && !orderStatusSlug) {
      throw new Error('Pathao order status could not be resolved');
    }

    const rawStatus = orderStatusSlug || orderStatus!;

    const status = normalizePathaoStatus(rawStatus);

    /* =======================================================
     * UPDATED AT
     * ======================================================= */

    const updatedAt =
      typeof payload.updated_at === 'string' ? payload.updated_at.trim() : undefined;

    let occurredAt: Date | undefined;

    if (updatedAt) {
      const parsedDate = new Date(updatedAt);

      if (Number.isNaN(parsedDate.getTime())) {
        throw new Error('Invalid Pathao webhook updated_at value');
      }

      occurredAt = parsedDate;
    }

    /* =======================================================
     * EVENT ID
     * ======================================================= */

    const eventId = createPathaoEventId({
      consignmentId,
      merchantOrderId,
      event,
      statusSlug: rawStatus,
      updatedAt,
    });

    /* =======================================================
     * FAILURE / OPERATIONAL REASON
     * =======================================================
     *
     * Only actual failed shipment states receive
     * failureReason.
     *
     * cancelled and returned are operational states,
     * not necessarily failures.
     * ======================================================= */

    const failureReason = status === 'failed' ? orderStatus : undefined;

    /* =======================================================
     * NORMALIZED RESULT
     * ======================================================= */

    return {
      eventId,

      eventType: event,

      /**
       * Pathao consignment_id is the courier-side shipment
       * identifier used by our shipment lookup.
       */
      trackingNumber: consignmentId,

      /**
       * merchant_order_id represents the merchant-side
       * courier reference.
       */
      courierReference: consignmentId,

      status,

      /**
       * Preserve Pathao's human-readable status for
       * tracking history.
       */
      note: orderStatus,

      occurredAt,

      failureReason,
    };
  }
}

/* =========================================================
 * ADAPTER FACTORY
 * ========================================================= */

export const getCourierWebhookAdapter = (
  courierProvider: CourierProviderWebhookData,
): CourierWebhookAdapter => {
  const providerCode = courierProvider.code.toUpperCase();

  switch (providerCode) {
    case 'GENERIC':
      return new GenericCourierWebhookAdapter();

    case 'PATHAO':
      return new PathaoCourierWebhookAdapter();

    default:
      throw new Error(`Webhook adapter is not configured for courier provider: ${providerCode}`);
  }
};
