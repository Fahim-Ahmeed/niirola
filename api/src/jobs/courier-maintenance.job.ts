import { CourierProvider } from '../models/courier-provider.model';
import { CourierWebhookEvent } from '../models/courier-webhook-event.model';
import { Order } from '../models/order.model';
import { Shipment } from '../models/shipment.model';

import {
  getCourierWebhookAdapter,
  UnsupportedCourierWebhookStatusError,
} from '../services/courier-webhook-adapter';
import { processCourierWebhook } from '../services/courier-webhook.service';
import { markShipmentBookingFailed } from '../services/shipment.service';
import { triggerShippingAssignmentAfterOrderConfirmation } from '../services/shipping-assignment-trigger.service';
import { AMBIGUOUS_BOOKING_FAILURE_PREFIX } from '../services/shipping/shipping-assignment/shipping-assignment.service';
import { shippingProviderFactory } from '../services/shipping/shipping-provider.factory';
import type { ShippingProviderConfig } from '../services/shipping/shipping-provider';

import { processCourierWebhookValidator } from '../validators/courier-webhook.validators';

const MINUTE = 60 * 1000;

const WEBHOOK_MIN_AGE_MS = 2 * MINUTE;
const WEBHOOK_MAX_AGE_MS = 24 * 60 * MINUTE;
const STUCK_PENDING_AFTER_MS = 10 * MINUTE;
const UNASSIGNED_MIN_AGE_MS = 5 * MINUTE;
const UNASSIGNED_MAX_AGE_MS = 3 * 24 * 60 * MINUTE;

const BATCH_SIZE = 50;

/* Pathao status polling (fallback for missed webhooks) */
const POLL_MIN_AGE_MS = 30 * MINUTE;
const POLL_COOLDOWN_MS = 30 * MINUTE;
const POLL_MAX_AGE_MS = 30 * 24 * 60 * MINUTE;
const POLL_BATCH_SIZE = 30;
const POLL_ACTIVE_STATUSES = ['created', 'picked_up', 'in_transit', 'out_for_delivery'];

/* In-memory cooldown so the same shipments are not re-polled every run. */
const lastPolledAt = new Map<string, number>();

/* ---------------------------------------------------------- */
/* 1. RETRY RECEIVED / IGNORED / FAILED WEBHOOK EVENTS         */
/* ---------------------------------------------------------- */

const retryWebhookEvents = async () => {
  const now = Date.now();

  const events = await CourierWebhookEvent.find({
    status: { $in: ['received', 'ignored', 'failed'] },
    createdAt: { $gte: new Date(now - WEBHOOK_MAX_AGE_MS) },
    updatedAt: { $lte: new Date(now - WEBHOOK_MIN_AGE_MS) },
  })
    .sort({ createdAt: 1 })
    .limit(BATCH_SIZE);

  for (const event of events) {
    try {
      const courierProvider = await CourierProvider.findById(event.courierProvider);

      if (!courierProvider || !courierProvider.isActive) {
        continue;
      }

      const normalized = getCourierWebhookAdapter(courierProvider).normalize({
        courierProvider,
        payload: event.payload,
        headers: {},
      });

      const validated = processCourierWebhookValidator.parse({
        courierProviderId: courierProvider._id.toString(),
        eventId: normalized.eventId,
        eventType: normalized.eventType,
        trackingNumber: normalized.trackingNumber,
        courierReference: normalized.courierReference,
        status: normalized.status,
        note: normalized.note,
        occurredAt: normalized.occurredAt,
        failureReason: normalized.failureReason,
        payload: event.payload,
      });

      await processCourierWebhook(validated);
    } catch (error) {
      console.error('[CourierMaintenance] Webhook retry failed', {
        eventId: event.eventId,
        error,
      });
    }
  }
};

/* ---------------------------------------------------------- */
/* 2. STUCK PENDING SHIPMENTS → FAILED (AMBIGUOUS)             */
/* ---------------------------------------------------------- */

const failStuckPendingShipments = async () => {
  const stuck = await Shipment.find({
    status: 'pending',
    updatedAt: { $lt: new Date(Date.now() - STUCK_PENDING_AFTER_MS) },
  })
    .select('_id order')
    .limit(BATCH_SIZE);

  for (const shipment of stuck) {
    try {
      await markShipmentBookingFailed({
        shipmentId: shipment._id.toString(),
        failureReason:
          `${AMBIGUOUS_BOOKING_FAILURE_PREFIX}Shipment stayed pending; courier booking state unknown`.slice(
            0,
            480,
          ),
      });

      console.error('[CourierMaintenance] Stuck pending shipment marked failed', {
        shipmentId: shipment._id.toString(),
        orderId: shipment.order.toString(),
      });
    } catch (error) {
      console.error('[CourierMaintenance] Failed to mark stuck shipment', {
        shipmentId: shipment._id.toString(),
        error,
      });
    }
  }
};

/* ---------------------------------------------------------- */
/* 3. CONFIRMED ORDERS WITHOUT SHIPMENT                        */
/* ---------------------------------------------------------- */

const retryUnassignedOrders = async () => {
  const now = Date.now();

  const orders = await Order.find({
    status: 'confirmed',
    updatedAt: {
      $lt: new Date(now - UNASSIGNED_MIN_AGE_MS),
      $gt: new Date(now - UNASSIGNED_MAX_AGE_MS),
    },
  })
    .select('_id')
    .limit(20)
    .lean();

  for (const order of orders) {
    if (await Shipment.exists({ order: order._id })) {
      continue;
    }

    /* Swallows its own errors; no-op when AUTO mode is disabled. */
    await triggerShippingAssignmentAfterOrderConfirmation(order._id.toString());
  }
};

/* ---------------------------------------------------------- */
/* 4. PATHAO STATUS POLLING (fallback for missed webhooks)     */
/* ---------------------------------------------------------- */

const pollPathaoShipmentStatuses = async () => {
  const courierProvider = await CourierProvider.findOne({
    code: 'PATHAO',
    isActive: true,
  }).select(
    '_id code supportsWebhook ' +
      '+apiConfig.baseUrl +apiConfig.apiKey +apiConfig.apiSecret ' +
      '+apiConfig.username +apiConfig.password +apiConfig.clientId ' +
      '+apiConfig.clientSecret +apiConfig.accessToken +apiConfig.storeId ' +
      '+apiConfig.environment',
  );

  if (!courierProvider) {
    return;
  }

  const apiConfig = courierProvider.get('apiConfig') as Record<string, string | undefined> | undefined;

  const providerConfig: ShippingProviderConfig = {
    baseUrl: apiConfig?.baseUrl,
    apiKey: apiConfig?.apiKey,
    apiSecret: apiConfig?.apiSecret,
    username: apiConfig?.username,
    password: apiConfig?.password,
    clientId: apiConfig?.clientId,
    clientSecret: apiConfig?.clientSecret,
    accessToken: apiConfig?.accessToken,
    storeId: apiConfig?.storeId,
    environment: apiConfig?.environment as ShippingProviderConfig['environment'],
  };

  const provider = shippingProviderFactory.getProvider('PATHAO', providerConfig);
  const webhookAdapter = getCourierWebhookAdapter(courierProvider);

  const now = Date.now();

  const candidates = await Shipment.find({
    courierProvider: courierProvider._id,
    status: { $in: POLL_ACTIVE_STATUSES },
    createdAt: { $gte: new Date(now - POLL_MAX_AGE_MS) },
    updatedAt: { $lte: new Date(now - POLL_MIN_AGE_MS) },
  })
    .sort({ updatedAt: 1 })
    .limit(POLL_BATCH_SIZE * 4)
    .select('_id order status courierReference trackingNumber');

  let polled = 0;

  for (const shipment of candidates) {
    if (polled >= POLL_BATCH_SIZE) {
      break;
    }

    const shipmentKey = shipment._id.toString();
    const lastPolled = lastPolledAt.get(shipmentKey);

    if (lastPolled && now - lastPolled < POLL_COOLDOWN_MS) {
      continue;
    }

    const consignmentId = (shipment.courierReference || shipment.trackingNumber)?.trim();

    if (!consignmentId) {
      continue;
    }

    polled += 1;
    lastPolledAt.set(shipmentKey, now);

    try {
      const remote = await provider.getShipmentStatus(consignmentId);

      const remoteData = (
        remote.rawResponse as {
          data?: {
            order_status?: string;
            order_status_slug?: string;
            updated_at?: string;
            merchant_order_id?: string;
          };
        } | null
      )?.data;

      /*
       * Reuse the webhook pipeline: build a Pathao-webhook-shaped
       * payload and run it through the same normalize -> process path
       * (same transaction, soldCount finalize, order sync).
       */
      const payload = {
        event: 'order.status.polled',
        consignment_id: consignmentId,
        merchant_order_id: remoteData?.merchant_order_id,
        order_status: remoteData?.order_status,
        order_status_slug: remoteData?.order_status_slug ?? remote.providerStatus,
        updated_at: remoteData?.updated_at,
      };

      const normalized = webhookAdapter.normalize({
        courierProvider,
        payload,
        headers: {},
      });

      /* Nothing new at Pathao: skip. */
      if (normalized.status === shipment.status) {
        continue;
      }

      const validated = processCourierWebhookValidator.parse({
        courierProviderId: courierProvider._id.toString(),
        eventId: normalized.eventId,
        eventType: normalized.eventType,
        trackingNumber: normalized.trackingNumber,
        courierReference: normalized.courierReference,
        status: normalized.status,
        note: normalized.note,
        occurredAt: normalized.occurredAt,
        failureReason: normalized.failureReason,
        payload,
      });

      await processCourierWebhook(validated);

      console.info('[CourierMaintenance] Pathao status synced by polling', {
        shipmentId: shipmentKey,
        from: shipment.status,
        to: normalized.status,
      });
    } catch (error) {
      if (error instanceof UnsupportedCourierWebhookStatusError) {
        continue;
      }

      console.error('[CourierMaintenance] Pathao status poll failed', {
        shipmentId: shipmentKey,
        error,
      });
    }
  }

  /* Keep the cooldown map bounded. */
  if (lastPolledAt.size > 5000) {
    for (const [key, ts] of lastPolledAt) {
      if (now - ts > POLL_COOLDOWN_MS) {
        lastPolledAt.delete(key);
      }
    }
  }
};

/* ---------------------------------------------------------- */
/* SCHEDULER                                                   */
/* ---------------------------------------------------------- */

let timer: NodeJS.Timeout | null = null;
let running = false;

export const runCourierMaintenance = async () => {
  if (running) {
    return;
  }

  running = true;

  try {
    await retryWebhookEvents();
    await failStuckPendingShipments();
    await retryUnassignedOrders();
    await pollPathaoShipmentStatuses();
  } catch (error) {
    console.error('[CourierMaintenance] Run failed', error);
  } finally {
    running = false;
  }
};

export const startCourierMaintenanceJob = (intervalMs = 5 * MINUTE) => {
  if (process.env.COURIER_MAINTENANCE_ENABLED !== 'true' || timer) {
    return;
  }

  timer = setInterval(() => {
    void runCourierMaintenance();
  }, intervalMs);

  timer.unref();
};

export const stopCourierMaintenanceJob = () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
};
