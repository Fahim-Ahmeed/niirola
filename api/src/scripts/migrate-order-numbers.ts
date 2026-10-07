import 'dotenv/config';

import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI is not configured.');
}

const getDhakaDateKey = (date: Date): string => {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(date)
    .replace(/-/g, '');
};

const migrateOrderNumbers = async () => {
  console.log('Connecting to MongoDB...');

  await mongoose.connect(MONGODB_URI);

  console.log('MongoDB connected.');
  console.log('');

  const db = mongoose.connection.db;

  if (!db) {
    throw new Error('MongoDB database connection is unavailable.');
  }

  const ordersCollection = db.collection('orders');
  const countersCollection = db.collection('ordernumbercounters');

  try {
    /*
     * IMPORTANT:
     * Use the native MongoDB collection here instead of the Mongoose
     * Order model because orderNumber is immutable in the schema.
     */

    const orders = await ordersCollection
      .find({
        $or: [
          { orderNumber: { $exists: false } },
          { orderNumber: null },
          { orderNumber: '' },
        ],
      })
      .project({
        _id: 1,
        createdAt: 1,
        orderNumber: 1,
      })
      .sort({
        createdAt: 1,
        _id: 1,
      })
      .toArray();

    console.log(`Orders requiring migration: ${orders.length}`);

    if (orders.length === 0) {
      console.log('No orders require migration.');
      return;
    }

    const groupedOrders = new Map<string, typeof orders>();

    for (const order of orders) {
      if (!order.createdAt) {
        throw new Error(
          `ORDER_CREATED_AT_MISSING: ${order._id.toString()}`,
        );
      }

      const dateKey = getDhakaDateKey(new Date(order.createdAt));

      const existing = groupedOrders.get(dateKey) ?? [];

      existing.push(order);

      groupedOrders.set(dateKey, existing);
    }

    let migratedCount = 0;

    for (const [dateKey, dateOrders] of groupedOrders) {
      /*
       * Determine the highest already-used sequence for this date.
       *
       * This makes the migration safe to re-run and prevents duplicate
       * order numbers if some orders were already migrated.
       */

      const existingNumbers = await ordersCollection
        .find({
          orderNumber: {
            $regex: `^NR-${dateKey}-[0-9]{6}$`,
          },
        })
        .project({
          orderNumber: 1,
        })
        .toArray();

      let sequence = 0;

      for (const existingOrder of existingNumbers) {
        const existingOrderNumber = existingOrder.orderNumber;

        if (typeof existingOrderNumber !== 'string') {
          continue;
        }

        const match = existingOrderNumber.match(
          new RegExp(`^NR-${dateKey}-(\\d{6})$`),
        );

        if (!match) {
          continue;
        }

        const existingSequence = Number(match[1]);

        if (existingSequence > sequence) {
          sequence = existingSequence;
        }
      }

      /*
       * Also check the counter document.
       *
       * This protects against a previous partially completed migration.
       */
      const existingCounter = await countersCollection.findOne({
        date: dateKey,
      });

      if (
        existingCounter &&
        typeof existingCounter.sequence === 'number' &&
        existingCounter.sequence > sequence
      ) {
        /*
         * Only trust the counter if corresponding order numbers already
         * exist. Otherwise an old failed migration may have advanced it
         * without actually writing orderNumber values.
         */
        if (existingNumbers.length > 0) {
          sequence = existingCounter.sequence;
        }
      }

      for (const order of dateOrders) {
        sequence += 1;

        if (sequence > 999999) {
          throw new Error(
            `ORDER_NUMBER_DAILY_LIMIT_REACHED: ${dateKey}`,
          );
        }

        const orderNumber = `NR-${dateKey}-${String(sequence).padStart(
          6,
          '0',
        )}`;

        const result = await ordersCollection.updateOne(
          {
            _id: order._id,
            $or: [
              { orderNumber: { $exists: false } },
              { orderNumber: null },
              { orderNumber: '' },
            ],
          },
          {
            $set: {
              orderNumber,
            },
          },
        );

        if (result.modifiedCount !== 1) {
          throw new Error(
            `ORDER_NUMBER_UPDATE_FAILED: ${order._id.toString()}`,
          );
        }

        migratedCount += 1;

        console.log(
          `${migratedCount}/${orders.length} → ${order._id.toString()} → ${orderNumber}`,
        );
      }

      /*
       * Keep the counter synchronized with the actual assigned sequence.
       */
      await countersCollection.updateOne(
        { date: dateKey },
        {
          $set: {
            date: dateKey,
            sequence,
          },
          $setOnInsert: {
            createdAt: new Date(),
          },
        },
        {
          upsert: true,
        },
      );
    }

    console.log('');
    console.log(
      `Migration completed: ${migratedCount} orders processed.`,
    );

    /*
     * Verification using the native collection.
     */

    const remainingOrders = await ordersCollection.countDocuments({
      $or: [
        { orderNumber: { $exists: false } },
        { orderNumber: null },
        { orderNumber: '' },
      ],
    });

    const duplicateNumbers = await ordersCollection.aggregate([
      {
        $match: {
          orderNumber: {
            $exists: true,
            $nin: [null, ''],
          },
        },
      },
      {
        $group: {
          _id: '$orderNumber',
          count: {
            $sum: 1,
          },
        },
      },
      {
        $match: {
          count: {
            $gt: 1,
          },
        },
      },
    ]).toArray();

    console.log('');
    console.log(
      '================ MIGRATION VERIFICATION ================',
    );
    console.log(
      `Orders missing orderNumber: ${remainingOrders}`,
    );
    console.log(
      `Duplicate orderNumbers: ${duplicateNumbers.length}`,
    );

    if (remainingOrders > 0) {
      throw new Error(
        `MIGRATION_VERIFICATION_FAILED: ${remainingOrders} orders still missing orderNumber.`,
      );
    }

    if (duplicateNumbers.length > 0) {
      throw new Error(
        'MIGRATION_VERIFICATION_FAILED: duplicate orderNumbers detected.',
      );
    }

    console.log('Migration verification PASSED.');
    console.log(
      '=========================================================',
    );
  } finally {
    await mongoose.disconnect();

    console.log('');
    console.log('MongoDB disconnected.');
  }
};

migrateOrderNumbers().catch((error) => {
  console.error('');
  console.error('Order number migration FAILED.');
  console.error(error);

  process.exit(1);
});