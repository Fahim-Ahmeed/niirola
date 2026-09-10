import { Types } from 'mongoose';

import { CourierProvider } from '../models/courier-provider.model';
import { CourierWebhookEvent } from '../models/courier-webhook-event.model';
import { Order } from '../models/order.model';
import { Shipment } from '../models/shipment.model';

import type {
  NormalizedCourierWebhookInput,
  ProcessCourierWebhookInput,
} from '../validators/courier-webhook.validators';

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

const ORDER_STATUS_MAP: Partial<Record<ShipmentStatus, string>> = {
  created: 'processing',
  picked_up: 'shipped',
  in_transit: 'shipped',
  out_for_delivery: 'out_for_delivery',
  delivered: 'delivered',
  cancelled: 'cancelled',
  returned: 'cancelled',
};

const validateObjectId = (value: string, fieldName: string) => {
  if (!Types.ObjectId.isValid(value)) {
    throw new Error(`Invalid ${fieldName}`);
  }
};

const isShipmentStatus = (value: string): value is ShipmentStatus => {
  return SHIPMENT_STATUSES.includes(value as ShipmentStatus);
};
const SHIPMENT_STATUS_PRIORITY: Record<ShipmentStatus, number> = {
  pending: 1,
  created: 2,
  picked_up: 3,
  in_transit: 4,
  out_for_delivery: 5,
  delivered: 6,
  /** * Terminal/problem states are handled separately. * Their numeric priority should not be used to * determine normal forward delivery progression. */ cancelled: 7,
  returned: 7,
  failed: 7,
};

const findExistingWebhookEvent = async (courierProviderId: string, eventId: string) => {
  return CourierWebhookEvent.findOne({
    courierProvider: new Types.ObjectId(courierProviderId),
    eventId,
  });
};

/**
 * Creates a webhook event safely.
 *
 * The unique compound index on
 * (courierProvider, eventId) protects against
 * concurrent duplicate webhook requests.
 */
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

const syncOrderStatus = async (orderId: Types.ObjectId, shipmentStatus: ShipmentStatus) => {
  const nextOrderStatus = ORDER_STATUS_MAP[shipmentStatus];

  if (!nextOrderStatus) {
    return;
  }

  const order = await Order.findById(orderId);

  if (!order) {
    throw new Error('Order not found for shipment');
  }

  /**
   * Do not move an already delivered/cancelled
   * order backwards because of a late webhook.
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
   * Ignore late/out-of-order webhook events
   * that would move the order backwards.
   */
  if (nextOrderStatus !== 'cancelled' && nextPriority < currentPriority) {
    return order;
  }

  order.status = nextOrderStatus as typeof order.status;

  await order.save();

  return order;
};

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
  const previousStatus = shipment.status;
  /** * Ignore late/out-of-order webhook events. * * Example: * delivered → in_transit * * The courier may send delayed events, but our * shipment must never move backwards. */ const previousPriority =
    SHIPMENT_STATUS_PRIORITY[previousStatus as ShipmentStatus] ?? 0;
  const incomingPriority = SHIPMENT_STATUS_PRIORITY[data.status];
  /** * Terminal shipment states should not be * overwritten by normal delivery statuses. */ const terminalStatuses: ShipmentStatus[] =
    ['delivered', 'cancelled', 'returned'];
  const isPreviousTerminal = terminalStatuses.includes(previousStatus as ShipmentStatus);
  const isIncomingNormalDeliveryStatus = !terminalStatuses.includes(data.status);
  if (isPreviousTerminal && isIncomingNormalDeliveryStatus) {
    return shipment;
  }
  /** * Ignore an older status when it has a lower * delivery progression priority. */ if (
    incomingPriority < previousPriority
  ) {
    return shipment;
  }
  /** * Do not move a cancelled/returned shipment * into another terminal state accidentally. */ if (
    (previousStatus === 'cancelled' || previousStatus === 'returned') &&
    data.status !== previousStatus
  ) {
    return shipment;
  }
  shipment.status = data.status;
  if (data.trackingNumber) {
    shipment.trackingNumber = data.trackingNumber;
  }
  if (data.courierReference) {
    shipment.courierReference = data.courierReference;
  }
  if (data.failureReason) {
    shipment.failureReason = data.failureReason;
  }
  if (data.status === 'picked_up' && !shipment.pickupAt) {
    shipment.pickupAt = data.occurredAt ?? new Date();
  }
  if (data.status === 'delivered' && !shipment.deliveredAt) {
    shipment.deliveredAt = data.occurredAt ?? new Date();
  }
  /** * Only append tracking history when: * - status changes, or * - courier sends a meaningful note. */ if (
    previousStatus !== data.status ||
    Boolean(data.note)
  ) {
    shipment.trackingHistory.push({
      status: data.status,
      note: data.note,
      source: 'WEBHOOK',
      occurredAt: data.occurredAt ?? new Date(),
    });
  }
  shipment.lastSyncedAt = new Date();
  await shipment.save();
  return shipment;
};

/**
 * Main webhook processing function.
 *
 * Flow:
 * 1. Validate courier provider.
 * 2. Create webhook event atomically.
 * 3. Reject duplicate event safely.
 * 4. Find related shipment.
 * 5. Update shipment.
 * 6. Sync order status.
 * 7. Mark webhook event as processed.
 */
export const processCourierWebhook = async (data: ProcessCourierWebhookInput) => {
  validateObjectId(data.courierProviderId, 'courier provider ID');

  /**
   * Validate the courier provider before
   * creating the webhook audit event.
   */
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

  /**
   * Create the event safely.
   *
   * If another request already created the
   * same event, return it as a duplicate.
   */
  const { event: webhookEvent, created } = await createWebhookEventSafely(data);

  if (!created) {
    return {
      duplicate: true,
      event: webhookEvent,
      shipment: null,
      order: null,
    };
  }

  try {
    const shipment = await findShipment(data.trackingNumber, data.courierReference);

    /**
     * A valid webhook may arrive before our
     * system knows about the shipment.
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

    /**
     * Safety check:
     * The shipment must belong to the
     * courier provider that sent the webhook.
     */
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

    const order = await syncOrderStatus(shipment.order, data.status);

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
    webhookEvent.status = 'failed';

    webhookEvent.processingError =
      error instanceof Error ? error.message : 'Webhook processing failed';

    webhookEvent.processedAt = new Date();

    await webhookEvent.save();

    throw error;
  }
};

/**
 * Creates a normalized processing payload.
 *
 * Courier-specific adapters should call this
 * after converting their raw webhook payload
 * into our common format.
 */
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

/**
 * Utility for checking whether a webhook
 * event has already been processed.
 */
export const isCourierWebhookProcessed = async (courierProviderId: string, eventId: string) => {
  validateObjectId(courierProviderId, 'courier provider ID');

  const event = await findExistingWebhookEvent(courierProviderId, eventId);

  return Boolean(event && event.status === 'processed');
};
