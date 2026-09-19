import 'dotenv/config';

import mongoose from 'mongoose';

import { processCourierWebhook } from '../services/courier-webhook.service';
import { Shipment } from '../models/shipment.model';
import { Order } from '../models/order.model';
import { CourierWebhookEvent } from '../models/courier-webhook-event.model';

const MONGODB_URI = process.env.MONGODB_URI;

const COURIER_PROVIDER_ID = '6aa2309461e1c6b6a884ee89';
const TRACKING_NUMBER = '84739201';
const ORDER_ID = '6a9a671534a3d291e817c0fe';
const SHIPMENT_ID = '6aa237837b2411ca06fd6b07';

const createPayload = (status: string) => ({
  event: 'order.updated',
  consignment_id: TRACKING_NUMBER,
  merchant_order_id: ORDER_ID,
  order_status: status,
  order_status_slug: status.toLowerCase().replace(/ /g, '_'),
  updated_at: new Date().toISOString(),
});

const processEvent = async (
  status: Parameters<typeof processCourierWebhook>[0]['status'],
  label: string,
) => {
  const eventId = `edge-${label}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const result = await processCourierWebhook({
    courierProviderId: COURIER_PROVIDER_ID,
    eventId,
    eventType: 'order.updated',
    trackingNumber: TRACKING_NUMBER,
    status,
    note: `Edge case test: ${label}`,
    occurredAt: new Date(),
    payload: createPayload(status),
  });

  const shipment = await Shipment.findById(SHIPMENT_ID).lean();
  const order = await Order.findById(ORDER_ID).lean();

  console.log(`\n[${label}]`);
  console.log(`Status sent: ${status}`);
  console.log(`Duplicate: ${result.duplicate}`);
  console.log(`Shipment status: ${shipment?.status}`);
  console.log(`Order status: ${order?.status}`);

  return {
    result,
    shipment,
    order,
  };
};

const resetToConfirmed = async () => {
  await Shipment.findByIdAndUpdate(
    SHIPMENT_ID,
    {
      $set: {
        status: 'pending',
        trackingNumber: TRACKING_NUMBER,
        deliveredAt: undefined,
        pickupAt: undefined,
        failureReason: undefined,
        lastSyncedAt: undefined,
        trackingHistory: [
          {
            status: 'pending',
            source: 'SYSTEM',
            note: 'Webhook runtime test reset',
            occurredAt: new Date(),
          },
        ],
      },
    },
    {
      returnDocument: 'after',
    },
  );

  await Order.findByIdAndUpdate(
    ORDER_ID,
    {
      $set: {
        status: 'confirmed',
        trackingHistory: [
          {
            status: 'confirmed',
            source: 'SYSTEM',
            note: 'Webhook runtime test reset',
            timestamp: new Date(),
          },
        ],
      },
    },
    {
      returnDocument: 'after',
    },
  );
};

const resetToProcessing = async () => {
  await Shipment.findByIdAndUpdate(
    SHIPMENT_ID,
    {
      $set: {
        status: 'pending',
        trackingNumber: TRACKING_NUMBER,
        deliveredAt: undefined,
        pickupAt: undefined,
        failureReason: undefined,
        lastSyncedAt: undefined,
        trackingHistory: [
          {
            status: 'pending',
            source: 'SYSTEM',
            note: 'Webhook failed-recovery test reset',
            occurredAt: new Date(),
          },
        ],
      },
    },
    {
      returnDocument: 'after',
    },
  );

  await Order.findByIdAndUpdate(
    ORDER_ID,
    {
      $set: {
        status: 'processing',
        trackingHistory: [
          {
            status: 'processing',
            source: 'SYSTEM',
            note: 'Webhook failed-recovery test reset',
            timestamp: new Date(),
          },
        ],
      },
    },
    {
      returnDocument: 'after',
    },
  );
};

const assertEqual = (actual: unknown, expected: unknown, label: string) => {
  if (actual !== expected) {
    throw new Error(
      `[ASSERTION FAILED] ${label}\nExpected: ${String(expected)}\nReceived: ${String(actual)}`,
    );
  }

  console.log(`✓ ${label}`);
};

const run = async () => {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured');
  }

  await mongoose.connect(MONGODB_URI);

  console.log('MongoDB connected');
  console.log('\nStarting courier webhook runtime tests...\n');

  /*
   * ==========================================================
   * HAPPY PATH
   * ==========================================================
   */

  await resetToConfirmed();

  console.log('\n==============================');
  console.log('HAPPY PATH');
  console.log('==============================');

  /*
   * confirmed → processing
   */
  const created = await processEvent('created', 'normal-created');

  assertEqual(created.shipment?.status, 'created', 'Shipment moves pending → created');

  assertEqual(created.order?.status, 'processing', 'Order moves confirmed → processing');

  /*
   * processing → shipped
   */
  const pickedUp = await processEvent('picked_up', 'normal-picked-up');

  assertEqual(pickedUp.shipment?.status, 'picked_up', 'Shipment moves created → picked_up');

  assertEqual(pickedUp.order?.status, 'shipped', 'Order moves processing → shipped');

  /*
   * shipped → shipped
   */
  const inTransit = await processEvent('in_transit', 'normal-in-transit');

  assertEqual(inTransit.shipment?.status, 'in_transit', 'Shipment moves picked_up → in_transit');

  assertEqual(inTransit.order?.status, 'shipped', 'Order remains shipped during in_transit');

  /*
   * shipped → out_for_delivery
   */
  const outForDelivery = await processEvent('out_for_delivery', 'normal-out-for-delivery');

  assertEqual(
    outForDelivery.shipment?.status,
    'out_for_delivery',
    'Shipment moves in_transit → out_for_delivery',
  );

  assertEqual(
    outForDelivery.order?.status,
    'out_for_delivery',
    'Order moves shipped → out_for_delivery',
  );

  /*
   * out_for_delivery → delivered
   */
  const delivered = await processEvent('delivered', 'normal-delivered');

  assertEqual(
    delivered.shipment?.status,
    'delivered',
    'Shipment moves out_for_delivery → delivered',
  );

  assertEqual(delivered.order?.status, 'delivered', 'Order moves out_for_delivery → delivered');

  /*
   * ==========================================================
   * TERMINAL STATE PROTECTION
   * ==========================================================
   */

  console.log('\n==============================');
  console.log('TERMINAL STATE PROTECTION');
  console.log('==============================');

  const rollbackInTransit = await processEvent('in_transit', 'rollback-in-transit');

  assertEqual(
    rollbackInTransit.shipment?.status,
    'delivered',
    'Delivered shipment does not move back to in_transit',
  );

  assertEqual(
    rollbackInTransit.order?.status,
    'delivered',
    'Delivered order does not move back to shipped',
  );

  const rollbackCancelled = await processEvent('cancelled', 'rollback-cancelled');

  assertEqual(
    rollbackCancelled.shipment?.status,
    'delivered',
    'Delivered shipment cannot become cancelled',
  );

  assertEqual(
    rollbackCancelled.order?.status,
    'delivered',
    'Delivered order remains delivered after cancelled webhook',
  );

  const rollbackFailed = await processEvent('failed', 'rollback-failed');

  assertEqual(
    rollbackFailed.shipment?.status,
    'delivered',
    'Delivered shipment cannot become failed',
  );

  assertEqual(
    rollbackFailed.order?.status,
    'delivered',
    'Delivered order remains delivered after failed webhook',
  );

  /*
   * ==========================================================
   * DUPLICATE EVENT
   * ==========================================================
   */

  console.log('\n==============================');
  console.log('DUPLICATE EVENT');
  console.log('==============================');

  const duplicateEventId = `edge-duplicate-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const firstDuplicateResult = await processCourierWebhook({
    courierProviderId: COURIER_PROVIDER_ID,
    eventId: duplicateEventId,
    eventType: 'order.updated',
    trackingNumber: TRACKING_NUMBER,
    status: 'delivered',
    note: 'Duplicate test - first event',
    occurredAt: new Date(),
    payload: createPayload('Delivered'),
  });

  const secondDuplicateResult = await processCourierWebhook({
    courierProviderId: COURIER_PROVIDER_ID,
    eventId: duplicateEventId,
    eventType: 'order.updated',
    trackingNumber: TRACKING_NUMBER,
    status: 'delivered',
    note: 'Duplicate test - second event',
    occurredAt: new Date(),
    payload: createPayload('Delivered'),
  });

  assertEqual(firstDuplicateResult.duplicate, false, 'First duplicate-test event is processed');

  assertEqual(
    secondDuplicateResult.duplicate,
    true,
    'Second identical event is detected as duplicate',
  );

  /*
   * ==========================================================
   * FAILED → RECOVERY
   * ==========================================================
   */

  console.log('\n==============================');
  console.log('FAILED → RECOVERY');
  console.log('==============================');

  await resetToProcessing();

  const failed = await processEvent('failed', 'failed-initial');

  assertEqual(failed.shipment?.status, 'failed', 'Shipment moves processing test state → failed');

  /*
   * Recovery to created.
   */
  const recovered = await processEvent('created', 'failed-recovery-created');

  assertEqual(recovered.shipment?.status, 'created', 'Failed shipment recovers to created');

  assertEqual(
    recovered.shipment?.failureReason,
    undefined,
    'Failure reason is cleared after recovery',
  );

  /*
   * Move forward again.
   */
  const recoveredPickedUp = await processEvent('picked_up', 'failed-recovery-picked-up');

  assertEqual(
    recoveredPickedUp.shipment?.status,
    'picked_up',
    'Recovered shipment moves to picked_up',
  );

  /*
   * ==========================================================
   * STALE EVENT AFTER PROGRESSION
   * ==========================================================
   */

  console.log('\n==============================');
  console.log('STALE EVENT PROTECTION');
  console.log('==============================');

  const staleCreated = await processEvent('created', 'stale-created-after-picked-up');

  assertEqual(
    staleCreated.shipment?.status,
    'picked_up',
    'Stale created event does not move shipment backwards',
  );

  /*
   * ==========================================================
   * FINAL STATE
   * ==========================================================
   */

  const finalShipment = await Shipment.findById(SHIPMENT_ID).lean();

  const finalOrder = await Order.findById(ORDER_ID).lean();

  const webhookEvents = await CourierWebhookEvent.find({
    courierProvider: COURIER_PROVIDER_ID,
    trackingNumber: TRACKING_NUMBER,
  })
    .sort({ createdAt: -1 })
    .limit(30)
    .lean();

  console.log('\n==============================');
  console.log('FINAL TEST RESULT');
  console.log('==============================');

  console.log(`Shipment status: ${finalShipment?.status}`);
  console.log(`Order status: ${finalOrder?.status}`);
  console.log(`Shipment tracking history count: ${finalShipment?.trackingHistory?.length ?? 0}`);
  console.log(`Recent webhook events checked: ${webhookEvents.length}`);

  console.log('\nRuntime test suite completed successfully.');

  await mongoose.disconnect();

  console.log('\nMongoDB disconnected');
};

run().catch(async (error) => {
  console.error('\nCourier webhook runtime test failed:\n');
  console.error(error);

  await mongoose.disconnect();

  process.exit(1);
});
