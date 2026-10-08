import 'dotenv/config';
import mongoose from 'mongoose';

import { Order, Payment } from '../models';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI is not configured');
}

/*
 * ============================================================
 * ORDER PAYMENT STATUS MIGRATION
 * ============================================================
 *
 * Purpose:
 * - Add paymentStatus to existing orders where it is missing
 * - Preserve existing paymentStatus values
 * - Reconstruct payment state from existing payment/order data
 * - Do not create or modify Payment documents
 *
 * Important:
 * - Payment.status and Order.paymentStatus are different concepts.
 * - This migration only updates Order.paymentStatus.
 * - Existing valid Order.paymentStatus values are never overwritten.
 *
 * Intended values:
 *
 * Order.paymentStatus:
 * - unpaid
 * - partially_paid
 * - paid
 * - failed
 * - refunded
 */

/*
 * ============================================================
 * PAYMENT STATUS TYPE
 * ============================================================
 */

type PaymentStatus =
  | 'unpaid'
  | 'partially_paid'
  | 'paid'
  | 'failed'
  | 'refunded';

/*
 * ============================================================
 * MIGRATION
 * ============================================================
 */

const migrateOrderPaymentStatus = async () => {
  try {
    /*
     * ========================================================
     * 1. CONNECT TO DATABASE
     * ========================================================
     */

    await mongoose.connect(MONGODB_URI);

    console.log('MongoDB connected');
    console.log('Starting order payment status migration...');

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
     * STATUS DISTRIBUTION
     * ========================================================
     */

    const distribution: Record<PaymentStatus, number> = {
      unpaid: 0,
      partially_paid: 0,
      paid: 0,
      failed: 0,
      refunded: 0,
    };

    /*
     * ========================================================
     * 4. PROCESS EACH ORDER
     * ========================================================
     */

    for (const order of orders) {
      /*
       * ------------------------------------------------------
       * Check raw MongoDB document
       * ------------------------------------------------------
       *
       * IMPORTANT:
       *
       * The Mongoose schema has:
       *
       * paymentStatus: {
       *   default: 'unpaid',
       * }
       *
       * Because of that, `order.paymentStatus` can return
       * "unpaid" even when the field does not physically exist
       * in the MongoDB document.
       *
       * Therefore, migration existence checks must use the raw
       * MongoDB collection instead of the hydrated Mongoose
       * document.
       */

      const rawOrder = await Order.collection.findOne(
        {
          _id: order._id,
        },
        {
          projection: {
            paymentStatus: 1,
          },
        },
      );

      /*
       * ------------------------------------------------------
       * Preserve existing paymentStatus
       * ------------------------------------------------------
       *
       * Only skip when paymentStatus actually exists in the
       * MongoDB document.
       */

      if (
        rawOrder &&
        Object.prototype.hasOwnProperty.call(
          rawOrder,
          'paymentStatus',
        ) &&
        rawOrder.paymentStatus !== null &&
        rawOrder.paymentStatus !== undefined
      ) {
        const existingPaymentStatus =
          rawOrder.paymentStatus as PaymentStatus;

        skipped++;

        if (existingPaymentStatus in distribution) {
          distribution[existingPaymentStatus]++;
        }

        console.log(
          `Skipped order ${order.orderNumber}: paymentStatus already exists (${existingPaymentStatus})`,
        );

        continue;
      }

      /*
       * ------------------------------------------------------
       * Find the payment document for this order
       * ------------------------------------------------------
       *
       * Payment.order is unique, so there can be at most one
       * Payment document for the order in the current system.
       */

      const payment = await Payment.findOne({
        order: order._id,
      })
        .select('status paymentType amount')
        .lean();

      /*
       * ------------------------------------------------------
       * Determine reconstructed payment status
       * ------------------------------------------------------
       */

      let paymentStatus: PaymentStatus;

      /*
       * ======================================================
       * REFUNDED
       * ======================================================
       *
       * A refunded Payment represents a fully refunded
       * payment transaction in the current architecture.
       */

      if (payment?.status === 'refunded') {
        paymentStatus = 'refunded';
      }

      /*
       * ======================================================
       * FAILED
       * ======================================================
       *
       * Failed payment should only reconstruct the order as
       * failed when there is no successful amount already
       * recorded on the order.
       */

      else if (
        payment?.status === 'failed' &&
        order.paidAmount === 0
      ) {
        paymentStatus = 'failed';
      }

      /*
       * ======================================================
       * PAID
       * ======================================================
       *
       * If the order already contains the full paid amount,
       * the order is considered fully paid regardless of the
       * current Payment document status.
       */

      else if (
        order.totalAmount > 0 &&
        order.paidAmount >= order.totalAmount
      ) {
        paymentStatus = 'paid';
      }

      /*
       * ======================================================
       * PARTIALLY PAID
       * ======================================================
       */

      else if (order.paidAmount > 0) {
        paymentStatus = 'partially_paid';
      }

      /*
       * ======================================================
       * UNPAID
       * ======================================================
       */

      else {
        paymentStatus = 'unpaid';
      }

      /*
       * ========================================================
       * UPDATE ORDER
       * ========================================================
       *
       * Use the raw MongoDB collection so the migration
       * explicitly creates the field in the database.
       */

      const updateResult = await Order.collection.updateOne(
        {
          _id: order._id,
          $or: [
            {
              paymentStatus: {
                $exists: false,
              },
            },
            {
              paymentStatus: null,
            },
          ],
        },
        {
          $set: {
            paymentStatus,
          },
        },
      );

      /*
       * ------------------------------------------------------
       * Handle concurrent/external update safely
       * ------------------------------------------------------
       */

      if (updateResult.modifiedCount === 0) {
        skipped++;

        console.log(
          `Skipped order ${order.orderNumber}: paymentStatus was already set`,
        );

        continue;
      }

      migrated++;

      distribution[paymentStatus]++;

      console.log(
        `Migrated order ${order.orderNumber}: ${paymentStatus}`,
      );
    }

    /*
     * ========================================================
     * 5. MIGRATION SUMMARY
     * ========================================================
     */

    console.log('');
    console.log('========================================');
    console.log('Order payment status migration completed');
    console.log('========================================');
    console.log(`Total orders : ${orders.length}`);
    console.log(`Migrated     : ${migrated}`);
    console.log(`Skipped      : ${skipped}`);
    console.log('');
    console.log('Payment status distribution:');
    console.log(`unpaid       : ${distribution.unpaid}`);
    console.log(
      `partially_paid: ${distribution.partially_paid}`,
    );
    console.log(`paid         : ${distribution.paid}`);
    console.log(`failed       : ${distribution.failed}`);
    console.log(`refunded     : ${distribution.refunded}`);
    console.log('========================================');

    /*
     * ========================================================
     * 6. VERIFICATION
     * ========================================================
     *
     * Use the raw MongoDB collection so Mongoose defaults do
     * not hide documents where paymentStatus is physically
     * missing.
     */

    const missingPaymentStatusCount =
      await Order.collection.countDocuments({
        $or: [
          {
            paymentStatus: {
              $exists: false,
            },
          },
          {
            paymentStatus: null,
          },
        ],
      });

    console.log('');
    console.log('Verification:');
    console.log(
      `Orders missing paymentStatus: ${missingPaymentStatusCount}`,
    );

    if (missingPaymentStatusCount > 0) {
      throw new Error(
        `Migration verification failed: ${missingPaymentStatusCount} orders are still missing paymentStatus`,
      );
    }

    console.log('Migration verification PASSED.');
  } catch (error) {
    /*
     * ========================================================
     * MIGRATION ERROR
     * ========================================================
     */

    console.error('');
    console.error('========================================');
    console.error('Order payment status migration failed');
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

migrateOrderPaymentStatus()
  .then(() => {
    console.log(
      'Migration process finished successfully.',
    );

    process.exit(0);
  })
  .catch(() => {
    console.error(
      'Migration process exited with an error.',
    );

    process.exit(1);
  });