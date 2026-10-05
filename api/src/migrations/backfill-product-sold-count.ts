import 'dotenv/config';

import mongoose, {
  Types,
  type ClientSession,
} from 'mongoose';

import { Order, Product } from '../models';
interface ProductSaleEntry {
  productId: Types.ObjectId;
  quantity: number;
}


const buildProductSales = (
  order: InstanceType<typeof Order>,
): ProductSaleEntry[] => {
  const sales = new Map<string, ProductSaleEntry>();

  for (const item of order.items) {
    if (item.quantity <= 0) {
      throw new Error(
        `INVALID_ORDER_ITEM_QUANTITY:${order._id.toString()}`,
      );
    }

    if (item.type === 'PRODUCT') {
      if (!item.product) {
        throw new Error(
          `INVALID_PRODUCT_ORDER_ITEM:${order._id.toString()}`,
        );
      }

      const productId = item.product;
      const key = productId.toString();

      const existing = sales.get(key);

      if (existing) {
        existing.quantity += item.quantity;
      } else {
        sales.set(key, {
          productId,
          quantity: item.quantity,
        });
      }

      continue;
    }

    if (item.type === 'BUNDLE') {
      if (
        !item.components ||
        item.components.length === 0
      ) {
        throw new Error(
          `INVALID_BUNDLE_ORDER_ITEM:${order._id.toString()}`,
        );
      }

      for (const component of item.components) {
        if (!component.product) {
          throw new Error(
            `INVALID_BUNDLE_COMPONENT_PRODUCT:${order._id.toString()}`,
          );
        }

        if (component.quantity <= 0) {
          throw new Error(
            `INVALID_BUNDLE_COMPONENT_QUANTITY:${order._id.toString()}`,
          );
        }

        const soldQuantity =
          component.quantity * item.quantity;

        const productId = component.product;
        const key = productId.toString();

        const existing = sales.get(key);

        if (existing) {
          existing.quantity += soldQuantity;
        } else {
          sales.set(key, {
            productId,
            quantity: soldQuantity,
          });
        }
      }
    }
  }

  return Array.from(sales.values());
};

const finalizeOrderSales = async (
  order: InstanceType<typeof Order>,
  session: ClientSession,
) => {
  const productSales = buildProductSales(order);

  if (productSales.length === 0) {
    throw new Error(
      `DELIVERED_ORDER_HAS_NO_SALES_ITEMS:${order._id.toString()}`,
    );
  }

  const productIds = productSales.map(
    (sale) => sale.productId,
  );

  const existingProducts = await Product.find({
    _id: {
      $in: productIds,
    },
  })
    .select('_id')
    .session(session)
    .lean();

  const existingProductIds = new Set(
    existingProducts.map((product) =>
      product._id.toString(),
    ),
  );

  for (const sale of productSales) {
    if (!existingProductIds.has(sale.productId.toString())) {
      throw new Error(
        `PRODUCT_NOT_FOUND:${sale.productId.toString()}:ORDER:${order._id.toString()}`,
      );
    }
  }

  await Product.bulkWrite(
    productSales.map((sale) => ({
      updateOne: {
        filter: {
          _id: sale.productId,
        },
        update: {
          $inc: {
            soldCount: sale.quantity,
          },
        },
      },
    })),
    {
      session,
    },
  );

  order.salesFinalizedAt = new Date();

  await order.save({
    session,
  });
};

const run = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error(
      'MONGODB_URI is not configured',
    );
  }

  await mongoose.connect(mongoUri);

  console.log(
    'Connected to MongoDB.',
  );

  let processed = 0;
  let skipped = 0;

  try {
    const orders = await Order.find({
      status: 'delivered',
      $or: [
        {
          salesFinalizedAt: null,
        },
        {
          salesFinalizedAt: {
            $exists: false,
          },
        },
      ],
    })
      .select(
        '_id status items salesFinalizedAt',
      )
      .sort({
        createdAt: 1,
        _id: 1,
      })
      .lean(false);

    console.log(
      `Found ${orders.length} delivered order(s) requiring sales backfill.`,
    );

    for (const order of orders) {
      const session =
        await mongoose.startSession();

      try {
        await session.withTransaction(
          async () => {
            const currentOrder =
              await Order.findById(order._id).session(
                session,
              );

            if (!currentOrder) {
              throw new Error(
                `ORDER_NOT_FOUND:${order._id.toString()}`,
              );
            }

            /*
             * Re-check inside the transaction.
             *
             * This protects against another process finalizing
             * the same order between the initial query and now.
             */
            if (currentOrder.salesFinalizedAt) {
              skipped += 1;
              return;
            }

            if (
              currentOrder.status !==
              'delivered'
            ) {
              skipped += 1;
              return;
            }

            await finalizeOrderSales(
              currentOrder,
              session,
            );

            processed += 1;
          },
        );
      } finally {
        await session.endSession();
      }
    }

    console.log('');
    console.log(
      'Product sales backfill completed.',
    );
    console.log(
      `Processed: ${processed}`,
    );
    console.log(
      `Skipped: ${skipped}`,
    );
  } finally {
    await mongoose.disconnect();

    console.log(
      'Disconnected from MongoDB.',
    );
  }
};

run().catch((error) => {
  console.error(
    'Product sales backfill failed:',
    error,
  );

  process.exit(1);
});