import { Types } from 'mongoose';

import { CourierProvider } from '../models/courier-provider.model';
import { CourierWebhookEvent } from '../models/courier-webhook-event.model';
import { Order } from '../models/order.model';
import { Shipment } from '../models/shipment.model';

import type {
  NormalizedCourierWebhookInput,
  ProcessCourierWebhookInput,
} from '../validators/courier-webhook.validators';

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
 * ORDER STATUS SYNC
 * =========================================================
 *
 * Not every courier status has a direct order status.
 *
 * failed:
 *   No order-level failed status exists, so shipment remains
 *   failed while order status is left unchanged.
 *
 * returned:
 *   A returned shipment means the order is operationally
 *   cancelled from the order lifecycle perspective.
 * ========================================================= */

const ORDER_STATUS_MAP: Partial<Record<ShipmentStatus, string>> = {
  created: 'processing',
  picked_up: 'shipped',
  in_transit: 'shipped',
  out_for_delivery: 'out_for_delivery',
  delivered: 'delivered',
  cancelled: 'cancelled',
  returned: 'cancelled',
};

/* =========================================================
 * NORMAL DELIVERY PROGRESSION
 *
 * These are the statuses where forward progression matters.
 * Terminal/problem states are deliberately excluded.
 * ========================================================= */

const SHIPMENT_STATUS_PRIORITY: Record<ShipmentStatus, number> = {
  pending: 1,
  created: 2,
  picked_up: 3,
  in_transit: 4,
  out_for_delivery: 5,
  delivered: 6,

  /**
   * Terminal/problem states are handled separately.
   * Their numeric priority should not be used to
   * determine normal forward delivery progression.
   */
  cancelled: 7,
  returned: 7,
  failed: 7,
};

/* =========================================================
 * TERMINAL SHIPMENT STATES
 * =========================================================
 *
 * These states cannot be overwritten by another state.
 *
 * delivered:
 *   Final successful delivery.
 *
 * cancelled:
 *   Shipment permanently cancelled.
 *
 * returned:
 *   Shipment completed its return lifecycle.
 *
 * failed is intentionally NOT included here.
 *
 * A courier may fail pickup/delivery and later retry,
 * producing created/picked_up/in_transit events.
 * ========================================================= */

const TERMINAL_SHIPMENT_STATUSES: readonly ShipmentStatus[] = [
  'delivered',
  'cancelled',
  'returned',
];

const isTerminalShipmentStatus = (status: ShipmentStatus): boolean => {
  return TERMINAL_SHIPMENT_STATUSES.includes(status);
};

/* =========================================================
 * OBJECT ID
 * ========================================================= */

const validateObjectId = (value: string, fieldName: string) => {
  if (!Types.ObjectId.isValid(value)) {
    throw new Error(`Invalid ${fieldName}`);
  }
};

/* =========================================================
 * STATUS VALIDATION
 * ========================================================= */

const isShipmentStatus = (value: string): value is ShipmentStatus => {
  return SHIPMENT_STATUSES.includes(value as ShipmentStatus);
};

/* =========================================================
 * FIND EXISTING WEBHOOK EVENT
 * ========================================================= */

const findExistingWebhookEvent = async (courierProviderId: string, eventId: string) => {
  return CourierWebhookEvent.findOne({
    courierProvider: new Types.ObjectId(courierProviderId),
    eventId,
  });
};

/* =========================================================
 * CREATE WEBHOOK EVENT SAFELY
 * =========================================================
 *
 * The unique compound index on:
 *
 *   courierProvider + eventId
 *
 * protects against concurrent duplicate webhook requests.
 * ========================================================= */

const createWebhookEventSafely = async (data: ProcessCourierWebhookInput) => {
  try {
    const event = await CourierWebhookEvent.create({
      courierProvider: new Types.ObjectId(data.courierProviderId),
      eventId: data.eventId,
      eventType: data.eventType,
      trackingNumber: data.trackingNumber,
      status: 'received',
      payload: data.payload,
    });

    return {
      event,
      created: true,
    };
  } catch (error) {
    /**
     * Another request may have created the same
     * webhook event between our checks.
     */
    if (error && typeof error === 'object' && 'code' in error && error.code === 11000) {
      const existingEvent = await findExistingWebhookEvent(data.courierProviderId, data.eventId);

      if (existingEvent) {
        return {
          event: existingEvent,
          created: false,
        };
      }
    }

    throw error;
  }
};

/* =========================================================
 * FIND SHIPMENT
 * ========================================================= */

const findShipment = async (trackingNumber?: string, courierReference?: string) => {
  if (!trackingNumber && !courierReference) {
    throw new Error('Tracking number or courier reference is required');
  }

  if (trackingNumber) {
    const shipment = await Shipment.findOne({
      trackingNumber,
    });

    if (shipment) {
      return shipment;
    }
  }

  if (courierReference) {
    const shipment = await Shipment.findOne({
      courierReference,
    });

    if (shipment) {
      return shipment;
    }
  }

  return null;
};

/* =========================================================
 * ORDER STATUS SYNC
 * ========================================================= */

const syncOrderStatus = async (orderId: Types.ObjectId, shipmentStatus: ShipmentStatus) => {
  const nextOrderStatus = ORDER_STATUS_MAP[shipmentStatus];

  /**
   * Some shipment statuses do not have an order-level
   * equivalent.
   *
   * Example:
   *   shipment failed
   *
   * Order has no failed state, so leave it unchanged.
   */
  if (!nextOrderStatus) {
    return null;
  }

  const order = await Order.findById(orderId);

  if (!order) {
    throw new Error('Order not found for shipment');
  }

  /**
   * Order-level terminal protection.
   *
   * Once an order is delivered or cancelled, a late courier
   * webhook must never move it to another state.
   */
  if (order.status === 'delivered' || order.status === 'cancelled') {
    return order;
  }

  const statusPriority: Record<string, number> = {
    pending: 1,
    confirmed: 2,
    processing: 3,
    shipped: 4,
    out_for_delivery: 5,
    delivered: 6,
    cancelled: 7,
  };

  const currentPriority = statusPriority[order.status] ?? 0;

  const nextPriority = statusPriority[nextOrderStatus] ?? 0;

  /**
   * Never move a normal order lifecycle backwards.
   *
   * Example:
   *
   * shipped → processing
   * out_for_delivery → shipped
   *
   * Both are ignored.
   */
  if (nextOrderStatus !== 'cancelled' && nextPriority < currentPriority) {
    return order;
  }

  /**
   * Cancelled is allowed as a terminal transition unless
   * the order was already delivered/cancelled above.
   *
   * This supports courier-side cancellation or return.
   */
  if (nextOrderStatus === 'cancelled' || nextPriority >= currentPriority) {
    order.status = nextOrderStatus as typeof order.status;

    await order.save();

    return order;
  }

  return order;
};

/* =========================================================
 * UPDATE SHIPMENT FROM WEBHOOK
 * ========================================================= */

const updateShipmentFromWebhook = async (
  shipment: Awaited<ReturnType<typeof Shipment.findOne>>,
  data: NormalizedCourierWebhookInput,
) => {
  if (!shipment) {
    throw new Error('Shipment not found');
  }

  if (!isShipmentStatus(data.status)) {
    throw new Error('Invalid shipment status');
  }

  const previousStatus = shipment.status as ShipmentStatus;

  const incomingStatus = data.status;

  /* =======================================================
   * TERMINAL STATE PROTECTION
   * =======================================================
   *
   * delivered:
   *   Only another delivered event is accepted.
   *
   * cancelled:
   *   Only another cancelled event is accepted.
   *
   * returned:
   *   Only another returned event is accepted.
   *
   * This prevents:
   *
   * delivered → cancelled
   * delivered → failed
   * delivered → returned
   * cancelled → delivered
   * returned → delivered
   * ======================================================= */

  if (isTerminalShipmentStatus(previousStatus)) {
    if (incomingStatus !== previousStatus) {
      return shipment;
    }
  }

  /* =======================================================
   * FAILED STATE
   * =======================================================
   *
   * Failed is a problem state, not a permanent terminal
   * state.
   *
   * This allows courier retry lifecycle:
   *
   * failed → created
   * failed → picked_up
   * failed → in_transit
   *
   * However, if the incoming status is another normal
   * status that is actually older than the current status,
   * the normal progression check below handles it.
   * ======================================================= */

  const previousIsNormalDeliveryStatus =
    !isTerminalShipmentStatus(previousStatus) && previousStatus !== 'failed';

  const incomingIsNormalDeliveryStatus =
    !isTerminalShipmentStatus(incomingStatus) && incomingStatus !== 'failed';

  /* =======================================================
   * NORMAL DELIVERY PROGRESSION
   * ======================================================= */

  if (previousIsNormalDeliveryStatus && incomingIsNormalDeliveryStatus) {
    const previousPriority = SHIPMENT_STATUS_PRIORITY[previousStatus];

    const incomingPriority = SHIPMENT_STATUS_PRIORITY[incomingStatus];

    /**
     * Ignore delayed/out-of-order courier events.
     *
     * Example:
     *
     * in_transit → picked_up
     *
     * must not happen.
     */
    if (incomingPriority < previousPriority) {
      return shipment;
    }
  }

  /* =======================================================
   * FAILED DUPLICATE
   * ======================================================= */

  if (
    previousStatus === 'failed' &&
    incomingStatus === 'failed' &&
    !data.note &&
    !data.failureReason
  ) {
    return shipment;
  }

  /* =======================================================
   * APPLY SHIPMENT UPDATE
   * ======================================================= */

  const statusChanged = previousStatus !== incomingStatus;

  shipment.status = incomingStatus;

  if (data.trackingNumber) {
    shipment.trackingNumber = data.trackingNumber;
  }

  if (data.courierReference) {
    shipment.courierReference = data.courierReference;
  }

  if (data.failureReason) {
    shipment.failureReason = data.failureReason;
  }

  if (incomingStatus === 'picked_up' && !shipment.pickupAt) {
    shipment.pickupAt = data.occurredAt ?? new Date();
  }

  if (incomingStatus === 'delivered' && !shipment.deliveredAt) {
    shipment.deliveredAt = data.occurredAt ?? new Date();
  }

  /* =======================================================
   * TRACKING HISTORY
   * =======================================================
   *
   * Append history when:
   * - status changed
   * - courier sent a meaningful note
   * - courier sent a failure reason
   * ======================================================= */

  if (statusChanged || Boolean(data.note) || Boolean(data.failureReason)) {
    shipment.trackingHistory.push({
      status: incomingStatus,
      note: data.note ?? data.failureReason,
      source: 'WEBHOOK',
      occurredAt: data.occurredAt ?? new Date(),
    });
  }

  shipment.lastSyncedAt = new Date();

  await shipment.save();

  return shipment;
};

/* =========================================================
 * MAIN WEBHOOK PROCESSOR
 * =========================================================
 *
 * Flow:
 *
 * 1. Validate courier provider.
 * 2. Create webhook event atomically.
 * 3. Reject duplicate event safely.
 * 4. Find related shipment.
 * 5. Verify provider ownership.
 * 6. Update shipment.
 * 7. Sync order status.
 * 8. Mark webhook event as processed.
 * ========================================================= */

export const processCourierWebhook = async (data: ProcessCourierWebhookInput) => {
  validateObjectId(data.courierProviderId, 'courier provider ID');

  /* =======================================================
   * COURIER PROVIDER VALIDATION
   * ======================================================= */

  const courierProvider = await CourierProvider.findById(data.courierProviderId);

  if (!courierProvider) {
    throw new Error('Courier provider not found');
  }

  if (!courierProvider.isActive) {
    throw new Error('Courier provider is inactive');
  }

  if (!courierProvider.supportsWebhook) {
    throw new Error('Courier provider does not support webhook');
  }

  /* =======================================================
   * CREATE WEBHOOK EVENT
   * ======================================================= */

  const { event: webhookEvent, created } = await createWebhookEventSafely(data);

  /**
   * Duplicate event.
   *
   * The unique index guarantees that the same provider
   * cannot create the same event twice.
   */
  if (!created) {
    return {
      duplicate: true,
      event: webhookEvent,
      shipment: null,
      order: null,
    };
  }

  try {
    /* =====================================================
     * FIND SHIPMENT
     * ===================================================== */

    const shipment = await findShipment(data.trackingNumber, data.courierReference);

    /**
     * A valid webhook may arrive before our system knows
     * about the shipment.
     *
     * Keep the event for audit purposes.
     */
    if (!shipment) {
      webhookEvent.status = 'ignored';

      webhookEvent.processingError = 'Shipment not found for webhook event';

      webhookEvent.processedAt = new Date();

      await webhookEvent.save();

      return {
        duplicate: false,
        event: webhookEvent,
        shipment: null,
        order: null,
      };
    }

    /* =====================================================
     * COURIER OWNERSHIP CHECK
     * ===================================================== */

    if (shipment.courierProvider.toString() !== data.courierProviderId) {
      webhookEvent.status = 'ignored';

      webhookEvent.shipment = shipment._id;

      webhookEvent.processingError = 'Shipment belongs to a different courier provider';

      webhookEvent.processedAt = new Date();

      await webhookEvent.save();

      return {
        duplicate: false,
        event: webhookEvent,
        shipment: null,
        order: null,
      };
    }

    /* =====================================================
     * UPDATE SHIPMENT
     * ===================================================== */

    const updatedShipment = await updateShipmentFromWebhook(shipment, {
      eventId: data.eventId,
      eventType: data.eventType,
      trackingNumber: data.trackingNumber,
      courierReference: data.courierReference,
      status: data.status,
      note: data.note,
      occurredAt: data.occurredAt,
      failureReason: data.failureReason,
    });

    /* =====================================================
     * SYNC ORDER
     * ===================================================== */

    const order = await syncOrderStatus(shipment.order, data.status);

    /* =====================================================
     * MARK WEBHOOK PROCESSED
     * ===================================================== */

    webhookEvent.shipment = updatedShipment._id;

    webhookEvent.status = 'processed';

    webhookEvent.processedAt = new Date();

    await webhookEvent.save();

    return {
      duplicate: false,
      event: webhookEvent,
      shipment: updatedShipment,
      order,
    };
  } catch (error) {
    /* =====================================================
     * WEBHOOK PROCESSING FAILURE
     * ===================================================== */

    webhookEvent.status = 'failed';

    webhookEvent.processingError =
      error instanceof Error ? error.message : 'Webhook processing failed';

    webhookEvent.processedAt = new Date();

    await webhookEvent.save();

    throw error;
  }
};

/* =========================================================
 * NORMALIZE WEBHOOK
 * ========================================================= */

export const normalizeCourierWebhook = (data: NormalizedCourierWebhookInput) => {
  return {
    eventId: data.eventId,
    eventType: data.eventType,
    trackingNumber: data.trackingNumber,
    courierReference: data.courierReference,
    status: data.status,
    note: data.note,
    occurredAt: data.occurredAt ?? new Date(),
    failureReason: data.failureReason,
  };
};

/* =========================================================
 * CHECK WEBHOOK PROCESSED
 * ========================================================= */

export const isCourierWebhookProcessed = async (courierProviderId: string, eventId: string) => {
  validateObjectId(courierProviderId, 'courier provider ID');

  const event = await findExistingWebhookEvent(courierProviderId, eventId);

  return Boolean(event && event.status === 'processed');
};
