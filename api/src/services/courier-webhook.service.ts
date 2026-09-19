import { ClientSession, startSession, Types } from 'mongoose';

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
 * ORDER STATUS
 * ========================================================= */

type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

/* =========================================================
 * ORDER STATUS MAP
 * =========================================================
 *
 * Courier shipment lifecycle owns these order transitions:
 *
 * created          → processing
 * picked_up        → shipped
 * in_transit       → shipped
 * out_for_delivery → out_for_delivery
 * delivered        → delivered
 *
 * Courier operational/problem states do not directly change
 * order status:
 *
 * failed
 * cancelled
 * returned
 *
 * Failed/returned/cancelled order handling is a separate
 * business workflow.
 * ========================================================= */

const ORDER_STATUS_MAP: Partial<Record<ShipmentStatus, OrderStatus>> = {
  created: 'processing',
  picked_up: 'shipped',
  in_transit: 'shipped',
  out_for_delivery: 'out_for_delivery',
  delivered: 'delivered',
};

/* =========================================================
 * SHIPMENT STATUS PRIORITY
 * =========================================================
 *
 * Normal delivery progression only.
 *
 * Terminal/problem states are handled separately and their
 * numeric priority must NOT be used to determine normal
 * forward progression.
 * ========================================================= */

const SHIPMENT_STATUS_PRIORITY: Record<ShipmentStatus, number> = {
  pending: 1,
  created: 2,
  picked_up: 3,
  in_transit: 4,
  out_for_delivery: 5,
  delivered: 6,

  cancelled: 7,
  returned: 7,
  failed: 7,
};

/* =========================================================
 * TERMINAL SHIPMENT STATES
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
 * WEBHOOK EVENT LOOKUP
 * ========================================================= */

const findExistingWebhookEvent = async (
  courierProviderId: string,
  eventId: string,
  session?: ClientSession,
) => {
  return CourierWebhookEvent.findOne({
    courierProvider: new Types.ObjectId(courierProviderId),
    eventId,
  }).session(session ?? null);
};

/* =========================================================
 * CREATE WEBHOOK EVENT SAFELY
 * =========================================================
 *
 * The compound unique index:
 *
 *   courierProvider + eventId
 *
 * provides the final concurrency protection.
 *
 * Event creation happens outside the processing transaction
 * so the original webhook can always be audited.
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
     * Another concurrent webhook request may have created
     * the same event between lookup and creation.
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
 * =========================================================
 *
 * Tracking number is preferred because it is normally the
 * courier-facing shipment identifier.
 *
 * Courier reference is used as fallback.
 * ========================================================= */

const findShipment = async (
  trackingNumber?: string,
  courierReference?: string,
  session?: ClientSession,
) => {
  if (!trackingNumber && !courierReference) {
    throw new Error('Tracking number or courier reference is required');
  }

  if (trackingNumber) {
    const shipment = await Shipment.findOne({
      trackingNumber,
    }).session(session ?? null);

    if (shipment) {
      return shipment;
    }
  }

  if (courierReference) {
    const shipment = await Shipment.findOne({
      courierReference,
    }).session(session ?? null);

    if (shipment) {
      return shipment;
    }
  }

  return null;
};

/* =========================================================
 * ORDER STATUS PRIORITY
 * ========================================================= */

const ORDER_STATUS_PRIORITY: Record<OrderStatus, number> = {
  pending: 1,
  confirmed: 2,
  processing: 3,
  shipped: 4,
  out_for_delivery: 5,
  delivered: 6,
  cancelled: 7,
};

/* =========================================================
 * ORDER STATUS SYNC
 * =========================================================
 *
 * Shipment lifecycle is the source of truth for:
 *
 *   processing
 *   shipped
 *   out_for_delivery
 *   delivered
 *
 * This function intentionally does NOT call the generic
 * order status service.
 * ========================================================= */

const syncOrderStatus = async (
  orderId: Types.ObjectId,
  shipmentStatus: ShipmentStatus,
  session: ClientSession,
) => {
  const nextOrderStatus = ORDER_STATUS_MAP[shipmentStatus];

  /**
   * Operational shipment states do not have a direct
   * order-level status transition.
   */
  if (!nextOrderStatus) {
    return null;
  }

  const order = await Order.findById(orderId).session(session);

  if (!order) {
    throw new Error('Order not found for shipment');
  }

  /* =======================================================
   * ORDER TERMINAL PROTECTION
   * ======================================================= */

  if (order.status === 'delivered' || order.status === 'cancelled') {
    return order;
  }

  /* =======================================================
   * INVALID PRE-SHIPMENT STATE PROTECTION
   * =======================================================
   *
   * A shipment webhook must not move a pending order
   * directly into the shipping lifecycle.
   *
   * A legitimate shipment should belong to a confirmed
   * or already-processing order.
   * ======================================================= */

  if (order.status === 'pending') {
    return order;
  }

  const currentPriority = ORDER_STATUS_PRIORITY[order.status as OrderStatus] ?? 0;

  const nextPriority = ORDER_STATUS_PRIORITY[nextOrderStatus] ?? 0;

  /**
   * Never move the order lifecycle backwards.
   *
   * Examples:
   *
   * shipped → processing
   * out_for_delivery → shipped
   * delivered → processing
   */
  if (nextPriority < currentPriority) {
    return order;
  }

  /**
   * Ignore equivalent status updates.
   */
  if (order.status === nextOrderStatus) {
    return order;
  }

  const trackingHistoryEntry = {
    status: nextOrderStatus,
    source: 'SYSTEM' as const,
    note: `Order status updated from shipment status: ${shipmentStatus}`,
    timestamp: new Date(),
  };

  /**
   * Atomic update inside the webhook transaction.
   */
  const updatedOrder = await Order.findByIdAndUpdate(
    orderId,
    {
      $set: {
        status: nextOrderStatus,
      },
      $push: {
        trackingHistory: trackingHistoryEntry,
      },
    },
    {
      returnDocument: 'after',
      runValidators: false,
      session,
    },
  );

  if (!updatedOrder) {
    throw new Error('Order not found for shipment');
  }

  return updatedOrder;
};

/* =========================================================
 * GET HIGHEST NORMAL SHIPMENT PRIORITY
 * =========================================================
 *
 * This is important for retryable failed shipments.
 *
 * Example:
 *
 * created
 *   ↓
 * picked_up
 *   ↓
 * in_transit
 *   ↓
 * failed
 *
 * A late "created" webhook must NOT move the shipment:
 *
 * failed → created
 *
 * Tracking history tells us that the shipment had already
 * reached in_transit.
 * ========================================================= */

const getHighestNormalShipmentPriority = (
  shipment: Awaited<ReturnType<typeof Shipment.findOne>>,
): number => {
  if (!shipment) {
    return 0;
  }

  let highestPriority = 0;

  const currentStatus = shipment.status as ShipmentStatus;

  if (
    isShipmentStatus(currentStatus) &&
    !isTerminalShipmentStatus(currentStatus) &&
    currentStatus !== 'failed'
  ) {
    highestPriority = SHIPMENT_STATUS_PRIORITY[currentStatus];
  }

  for (const historyEntry of shipment.trackingHistory ?? []) {
    const historyStatus = historyEntry.status as string;

    if (!isShipmentStatus(historyStatus)) {
      continue;
    }

    if (isTerminalShipmentStatus(historyStatus) || historyStatus === 'failed') {
      continue;
    }

    highestPriority = Math.max(highestPriority, SHIPMENT_STATUS_PRIORITY[historyStatus]);
  }

  return highestPriority;
};

/* =========================================================
 * UPDATE SHIPMENT FROM WEBHOOK
 * ========================================================= */

const updateShipmentFromWebhook = async (
  shipment: Awaited<ReturnType<typeof Shipment.findOne>>,
  data: NormalizedCourierWebhookInput,
  session: ClientSession,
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
   * delivered/cancelled/returned cannot be overwritten.
   *
   * Duplicate events for the same terminal state are
   * harmless.
   * ======================================================= */

  if (isTerminalShipmentStatus(previousStatus)) {
    if (incomingStatus !== previousStatus) {
      return shipment;
    }
  }

  /* =======================================================
   * NORMAL PROGRESSION PROTECTION
   * =======================================================
   *
   * We use both the current status and tracking history.
   *
   * This protects against stale events even after the
   * shipment temporarily entered the retryable failed state.
   * ======================================================= */

  const incomingIsNormalDeliveryStatus =
    !isTerminalShipmentStatus(incomingStatus) && incomingStatus !== 'failed';

  if (incomingIsNormalDeliveryStatus) {
    const highestKnownPriority = getHighestNormalShipmentPriority(shipment);

    const incomingPriority = SHIPMENT_STATUS_PRIORITY[incomingStatus];

    /**
     * Ignore stale courier events.
     *
     * Example:
     *
     * known history:
     *   in_transit
     *
     * current:
     *   failed
     *
     * incoming:
     *   created
     *
     * Result:
     *   ignored
     */
    if (incomingPriority < highestKnownPriority) {
      return shipment;
    }
  }

  /* =======================================================
   * FAILED STATE
   * =======================================================
   *
   * failed is retryable.
   *
   * A later normal courier status may recover the shipment,
   * but only if it does not regress the shipment's known
   * successful progression.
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

  /**
   * Once the shipment successfully recovers from failed,
   * clear the old failure reason.
   */
  if (incomingStatus !== 'failed' && previousStatus === 'failed') {
    shipment.failureReason = undefined;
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
   * Add a history entry when:
   *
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

  await shipment.save({
    session,
  });

  return shipment;
};

/* =========================================================
 * WEBHOOK EVENT RETRY POLICY
 * =========================================================
 *
 * processed:
 *   Never process again.
 *
 * received:
 *   May be claimed by a transaction.
 *
 * processing:
 *   Another request is currently processing it.
 *
 * failed:
 *   Retryable.
 *
 * ignored:
 *   Retryable.
 * ========================================================= */

const isWebhookEventRetryable = (status: string) => {
  return status === 'failed' || status === 'ignored';
};

/* =========================================================
 * CLAIM WEBHOOK EVENT
 * =========================================================
 *
 * This is an atomic state transition.
 *
 * Only one concurrent request can successfully move:
 *
 * received/failed/ignored
 *        ↓
 *    processing
 *
 * This prevents two retry requests from processing the same
 * webhook simultaneously.
 *
 * The operation is performed inside the transaction so a
 * processing failure rolls the claim back.
 * ========================================================= */

const claimWebhookEvent = async (
  courierProviderId: string,
  eventId: string,
  session: ClientSession,
) => {
  return CourierWebhookEvent.findOneAndUpdate(
    {
      courierProvider: new Types.ObjectId(courierProviderId),
      eventId,
      status: {
        $in: ['received', 'failed', 'ignored'],
      },
    },
    {
      $set: {
        status: 'processing',
        processingError: undefined,
        processedAt: undefined,
      },
    },
    {
      returnDocument: 'after',
      session,
    },
  );
};

/* =========================================================
 * MAIN WEBHOOK PROCESSOR
 * =========================================================
 *
 * Flow:
 *
 * 1. Validate courier provider.
 * 2. Create/find webhook event.
 * 3. Start transaction.
 * 4. Atomically claim event.
 * 5. Find shipment.
 * 6. Verify courier ownership.
 * 7. Update shipment.
 * 8. Sync order status.
 * 9. Mark event processed/ignored.
 * 10. Commit transaction.
 *
 * Failure:
 *
 * transaction rollback
 *        ↓
 * persist event as failed
 *        ↓
 * retry remains possible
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
   * CREATE / FIND WEBHOOK EVENT
   * ======================================================= */

  const { event: existingOrNewEvent, created } = await createWebhookEventSafely(data);

  /**
   * Existing processed event is a duplicate.
   */
  if (!created && existingOrNewEvent.status === 'processed') {
    return {
      duplicate: true,
      event: existingOrNewEvent,
      shipment: null,
      order: null,
    };
  }

  /**
   * received / processing means another request may
   * currently own the event.
   *
   * failed / ignored are retryable and will be claimed
   * atomically below.
   */
  if (
    !created &&
    !isWebhookEventRetryable(existingOrNewEvent.status) &&
    existingOrNewEvent.status !== 'received'
  ) {
    return {
      duplicate: true,
      event: existingOrNewEvent,
      shipment: null,
      order: null,
    };
  }

  /* =======================================================
   * TRANSACTION
   * ======================================================= */

  const session = await startSession();

  try {
    let result:
      | {
          shipment: Awaited<ReturnType<typeof Shipment.findOne>>;
          order: Awaited<ReturnType<typeof Order.findById>>;
        }
      | undefined;

    await session.withTransaction(async () => {
      /* ===================================================
       * ATOMIC EVENT CLAIM
       * =================================================== */

      const webhookEvent = await claimWebhookEvent(data.courierProviderId, data.eventId, session);

      /**
       * Another request already owns this event.
       */
      if (!webhookEvent) {
        result = {
          shipment: null,
          order: null,
        };

        return;
      }

      /* ===================================================
       * FIND SHIPMENT
       * =================================================== */

      const shipment = await findShipment(data.trackingNumber, data.courierReference, session);

      /**
       * Valid courier webhook may arrive before our local
       * shipment record exists.
       *
       * Mark ignored so the event remains retryable.
       */
      if (!shipment) {
        webhookEvent.status = 'ignored';

        webhookEvent.processingError = 'Shipment not found for webhook event';

        webhookEvent.processedAt = new Date();

        await webhookEvent.save({
          session,
        });

        result = {
          shipment: null,
          order: null,
        };

        return;
      }

      /* ===================================================
       * COURIER OWNERSHIP CHECK
       * =================================================== */

      if (shipment.courierProvider.toString() !== data.courierProviderId) {
        webhookEvent.status = 'ignored';

        webhookEvent.shipment = shipment._id;

        webhookEvent.processingError = 'Shipment belongs to a different courier provider';

        webhookEvent.processedAt = new Date();

        await webhookEvent.save({
          session,
        });

        result = {
          shipment: null,
          order: null,
        };

        return;
      }

      /* ===================================================
       * UPDATE SHIPMENT
       * =================================================== */

      const updatedShipment = await updateShipmentFromWebhook(
        shipment,
        {
          eventId: data.eventId,
          eventType: data.eventType,
          trackingNumber: data.trackingNumber,
          courierReference: data.courierReference,
          status: data.status,
          note: data.note,
          occurredAt: data.occurredAt,
          failureReason: data.failureReason,
        },
        session,
      );

      /* ===================================================
       * SYNC ORDER
       * =================================================== */

      const order = await syncOrderStatus(shipment.order, data.status, session);

      /* ===================================================
       * MARK WEBHOOK PROCESSED
       * =================================================== */

      webhookEvent.shipment = updatedShipment._id;

      webhookEvent.status = 'processed';

      webhookEvent.processingError = undefined;

      webhookEvent.processedAt = new Date();

      await webhookEvent.save({
        session,
      });

      result = {
        shipment: updatedShipment,
        order,
      };
    });

    /* =====================================================
     * CHECK ATOMIC CLAIM RESULT
     * ===================================================== */

    const finalEvent = await findExistingWebhookEvent(data.courierProviderId, data.eventId);

    /**
     * If another request claimed the event first,
     * treat this request as duplicate.
     */
    if (!finalEvent || finalEvent.status === 'processing') {
      return {
        duplicate: true,
        event: finalEvent ?? existingOrNewEvent,
        shipment: null,
        order: null,
      };
    }

    return {
      duplicate: false,
      event: finalEvent,
      shipment: result?.shipment ?? null,
      order: result?.order ?? null,
    };
  } catch (error) {
    /* =====================================================
     * TRANSACTION FAILED
     * =====================================================
     *
     * All shipment/order changes are rolled back.
     *
     * Persist the failed event outside the aborted
     * transaction so the courier can retry it later.
     * ===================================================== */

    const processingError = error instanceof Error ? error.message : 'Webhook processing failed';

    try {
      await CourierWebhookEvent.findOneAndUpdate(
        {
          courierProvider: new Types.ObjectId(data.courierProviderId),
          eventId: data.eventId,
        },
        {
          $set: {
            status: 'failed',
            processingError,
            processedAt: new Date(),
          },
        },
        {
          returnDocument: 'after',
        },
      );
    } catch {
      /**
       * Never hide the original webhook processing error
       * if failed-state persistence itself fails.
       */
    }

    throw error;
  } finally {
    await session.endSession();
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
