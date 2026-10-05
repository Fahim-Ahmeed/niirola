import 'dotenv/config';

import mongoose, { Types } from 'mongoose';

import { Order, Product } from '../models';

const TARGET_ORDER_ID = '6a9a671534a3d291e817c0fe';

const run = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI is not configured');
  }

  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB.');

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(TARGET_ORDER_ID)
        .select('_id status salesFinalizedAt items')
        .lean()
        .session(session);

      if (!order) {
        throw new Error(`Order not found: ${TARGET_ORDER_ID}`);
      }

      if (order.status !== 'delivered') {
        throw new Error(
          `Order must be delivered. Current status: ${order.status}`,
        );
      }

      if (!order.salesFinalizedAt) {
        throw new Error(
          'salesFinalizedAt is not set. This repair script is only for the already-finalized test order.',
        );
      }

      const productSales = new Map<string, number>();

      for (const item of order.items) {
        // Legacy product order item:
        // product exists but type is missing.
        const isProductItem =
          item.type === 'PRODUCT' ||
          (!item.type && item.product);

        if (isProductItem) {
          if (!item.product) {
            throw new Error(
              'Legacy product order item is missing product ID.',
            );
          }

          if (item.quantity <= 0) {
            throw new Error(
              'Legacy product order item has invalid quantity.',
            );
          }

          const productId = item.product.toString();

          productSales.set(
            productId,
            (productSales.get(productId) ?? 0) + item.quantity,
          );

          continue;
        }

        if (item.type === 'BUNDLE') {
          throw new Error(
            'Bundle repair is not supported by this one-time test repair script.',
          );
        }

        throw new Error(
          `Unsupported legacy order item format for item: ${JSON.stringify(
            item,
          )}`,
        );
      }

      if (productSales.size === 0) {
        throw new Error(
          'No product sales could be derived from this order.',
        );
      }

      const productIds = Array.from(productSales.keys()).map(
        (id) => new Types.ObjectId(id),
      );

      const existingProducts = await Product.find({
        _id: { $in: productIds },
      })
        .select('_id name soldCount initialSoldCount')
        .session(session)
        .lean();

      const existingProductIds = new Set(
        existingProducts.map((product) => product._id.toString()),
      );

      for (const productId of productSales.keys()) {
        if (!existingProductIds.has(productId)) {
          throw new Error(
            `Product referenced by order does not exist: ${productId}`,
          );
        }
      }

      const operations = Array.from(productSales.entries()).map(
        ([productId, quantity]) => ({
          updateOne: {
            filter: {
              _id: new Types.ObjectId(productId),
            },
            update: {
              $inc: {
                soldCount: quantity,
              },
            },
          },
        }),
      );

      await Product.bulkWrite(operations, {
        session,
      });

      console.log('');
      console.log('Sales repair applied:');

      for (const [productId, quantity] of productSales.entries()) {
        console.log(
          `- Product ${productId}: +${quantity} sold`,
        );
      }
    });

    const finalProducts = await Product.find({
      _id: {
        $in: [
          ...new Set(
            (
              await Order.findById(TARGET_ORDER_ID)
                .select('items')
                .lean()
            )?.items
              ?.filter((item) => item.product)
              .map((item) => item.product?.toString())
              .filter(Boolean) ?? [],
          ),
        ],
      },
    })
      .select('_id name soldCount initialSoldCount')
      .lean();

    console.log('');
    console.log('Final product sales state:');

    for (const product of finalProducts) {
      console.log(
        `- ${product.name} | soldCount=${product.soldCount ?? 0} | initialSoldCount=${product.initialSoldCount ?? 0}`,
      );
    }

    console.log('');
    console.log('✓ Test order sales repaired successfully.');
  } finally {
    await session.endSession();
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
};

run().catch((error) => {
  console.error('');
  console.error('Sales repair failed:', error);
  process.exit(1);
});