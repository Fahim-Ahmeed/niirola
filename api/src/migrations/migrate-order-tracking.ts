import mongoose from 'mongoose';

import { Order } from '../models';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI is not configured');
}

/*
 * ============================================================
 * ORDER TRACKING MIGRATION
 * ============================================================
 *
 * Purpose:
 * - Add tracking history to existing orders
 * - Preserve the current order status
 * - Do not overwrite existing tracking history
 *
 * Important:
 * Historical timestamps cannot be known accurately for
 * old orders because the old system did not store status-change
 * timestamps.
 *
 * Therefore this migration uses:
 * - createdAt for the initial pending event
 * - updatedAt for reconstructed historical events
 *
 * This migration is intended primarily for development/
 * existing test orders.
 */

/*
 * ============================================================
 * ORDER STATUS TYPE
 * ============================================================
 */

type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

/*
 * ============================================================
 * TRACKING HISTORY ITEM TYPE
 * ============================================================
 */

type TrackingHistoryItem = {
  status: OrderStatus;
  note: string;
  timestamp: Date;
  updatedBy: null;
  source: 'SYSTEM';
};

/*
 * ============================================================
 * MIGRATION
 * ============================================================
 */

const migrateOrderTracking = async () => {
  try {
    /*
     * ========================================================
     * 1. CONNECT TO DATABASE
     * ========================================================
     */

    await mongoose.connect(MONGODB_URI);

    console.log('MongoDB connected');
    console.log('Starting order tracking migration...');

    /*
     * ========================================================
     * 2. GET ALL ORDERS
     * ========================================================
     */

    const orders = await Order.find({});

    console.log(`Found ${orders.length} orders`);

    /*
     * ========================================================
     * 3. MIGRATION COUNTERS
     * ========================================================
     */

    let migrated = 0;
    let skipped = 0;

    /*
     * ========================================================
     * 4. PROCESS EACH ORDER
     * ========================================================
     */

    for (const order of orders) {
      /*
       * ------------------------------------------------------
       * Skip orders that already have tracking history
       * ------------------------------------------------------
       */

      if (order.trackingHistory && order.trackingHistory.length > 0) {
        skipped++;

        console.log(`Skipped order ${order._id}: tracking history already exists`);

        continue;
      }

      /*
       * ------------------------------------------------------
       * Base timestamp
       * ------------------------------------------------------
       */

      const createdAt = order.createdAt ?? new Date();

      const updatedAt = order.updatedAt ?? createdAt;

      /*
       * ------------------------------------------------------
       * Create temporary history array
       *
       * IMPORTANT:
       *
       * This is a normal JavaScript array.
       * We will NOT assign it directly to:
       *
       * order.trackingHistory
       *
       * because Mongoose expects a DocumentArray.
       *
       * Instead we will use:
       *
       * order.trackingHistory.push(...history)
       * ------------------------------------------------------
       */

      const history: TrackingHistoryItem[] = [];

      /*
       * ======================================================
       * PENDING
       * ======================================================
       */

      history.push({
        status: 'pending',

        note: 'Order placed successfully.',

        timestamp: createdAt,

        updatedBy: null,

        source: 'SYSTEM',
      });

      /*
       * ======================================================
       * CONFIRMED
       * ======================================================
       */

      if (
        order.status === 'confirmed' ||
        order.status === 'processing' ||
        order.status === 'shipped' ||
        order.status === 'out_for_delivery' ||
        order.status === 'delivered'
      ) {
        history.push({
          status: 'confirmed',

          note: 'Payment received successfully. Your order has been confirmed.',

          timestamp: updatedAt,

          updatedBy: null,

          source: 'SYSTEM',
        });
      }

      /*
       * ======================================================
       * PROCESSING
       * ======================================================
       */

      if (
        order.status === 'processing' ||
        order.status === 'shipped' ||
        order.status === 'out_for_delivery' ||
        order.status === 'delivered'
      ) {
        history.push({
          status: 'processing',

          note: 'Your order is being prepared.',

          timestamp: updatedAt,

          updatedBy: null,

          source: 'SYSTEM',
        });
      }

      /*
       * ======================================================
       * SHIPPED
       * ======================================================
       */

      if (
        order.status === 'shipped' ||
        order.status === 'out_for_delivery' ||
        order.status === 'delivered'
      ) {
        history.push({
          status: 'shipped',

          note: 'Your order has been shipped.',

          timestamp: updatedAt,

          updatedBy: null,

          source: 'SYSTEM',
        });
      }

      /*
       * ======================================================
       * OUT FOR DELIVERY
       * ======================================================
       */

      if (order.status === 'out_for_delivery' || order.status === 'delivered') {
        history.push({
          status: 'out_for_delivery',

          note: 'Your order is out for delivery.',

          timestamp: updatedAt,

          updatedBy: null,

          source: 'SYSTEM',
        });
      }

      /*
       * ======================================================
       * DELIVERED
       * ======================================================
       */

      if (order.status === 'delivered') {
        history.push({
          status: 'delivered',

          note: 'Your order has been delivered successfully.',

          timestamp: updatedAt,

          updatedBy: null,

          source: 'SYSTEM',
        });
      }

      /*
       * ======================================================
       * CANCELLED
       * ======================================================
       */

      if (order.status === 'cancelled') {
        history.push({
          status: 'cancelled',

          note: 'Order cancelled.',

          timestamp: updatedAt,

          updatedBy: null,

          source: 'SYSTEM',
        });
      }

      /*
       * ======================================================
       * ADD HISTORY TO MONGOOSE DOCUMENT
       * ======================================================
       *
       * IMPORTANT:
       *
       * Do NOT do:
       *
       * order.trackingHistory = history;
       *
       * because trackingHistory is a Mongoose DocumentArray.
       *
       * push() lets Mongoose convert each object into the
       * correct subdocument type.
       */

      order.trackingHistory.push(...history);

      /*
       * ======================================================
       * SAVE ORDER
       * ======================================================
       */

      await order.save();

      migrated++;

      console.log(`Migrated order ${order._id}: ${order.status}`);
    }

    /*
     * ========================================================
     * 5. MIGRATION SUMMARY
     * ========================================================
     */

    console.log('');
    console.log('========================================');
    console.log('Order tracking migration completed');
    console.log('========================================');
    console.log(`Total orders : ${orders.length}`);
    console.log(`Migrated     : ${migrated}`);
    console.log(`Skipped      : ${skipped}`);
    console.log('========================================');
  } catch (error) {
    /*
     * ========================================================
     * MIGRATION ERROR
     * ========================================================
     */

    console.error('');
    console.error('========================================');
    console.error('Order tracking migration failed');
    console.error('========================================');
    console.error(error);
    console.error('========================================');

    throw error;
  } finally {
    /*
     * ========================================================
     * DISCONNECT DATABASE
     * ========================================================
     */

    await mongoose.disconnect();

    console.log('MongoDB disconnected');
  }
};

/*
 * ============================================================
 * RUN MIGRATION
 * ============================================================
 */

migrateOrderTracking()
  .then(() => {
    console.log('Migration process finished successfully.');

    process.exit(0);
  })
  .catch(() => {
    console.error('Migration process exited with an error.');

    process.exit(1);
  });
