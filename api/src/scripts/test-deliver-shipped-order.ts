import 'dotenv/config';

import mongoose from 'mongoose';

import { Order, Product } from '../models';
import { Shipment } from '../models/shipment.model';
import { updateShipmentStatus } from '../services/shipment.service';

const TARGET_ORDER_ID = '6a9a671534a3d291e817c0fe';

const run = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI is not configured');
  }

  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB.');

  try {
    const order = await Order.findById(TARGET_ORDER_ID)
      .select('_id status salesFinalizedAt items')
      .lean();

    if (!order) {
      throw new Error(`Order not found: ${TARGET_ORDER_ID}`);
    }

    console.log(`Order: ${order._id.toString()}`);
    console.log(`Current order status: ${order.status}`);
    console.log(
      `Current salesFinalizedAt: ${
        order.salesFinalizedAt
          ? order.salesFinalizedAt.toISOString()
          : 'null'
      }`,
    );

    if (order.salesFinalizedAt) {
      throw new Error(
        'This order has already finalized sales. Aborting to prevent duplicate sales.',
      );
    }

    const shipment = await Shipment.findOne({
      order: order._id,
    })
      .select('_id order status deliveredAt')
      .lean();

    if (!shipment) {
      throw new Error(
        `Shipment not found for order: ${TARGET_ORDER_ID}`,
      );
    }

    console.log(`Shipment: ${shipment._id.toString()}`);
    console.log(`Current shipment status: ${shipment.status}`);
    console.log(
      `Existing deliveredAt: ${
        shipment.deliveredAt
          ? shipment.deliveredAt.toISOString()
          : 'null'
      }`,
    );

    const allowedTestStatuses = [
      'picked_up',
      'in_transit',
      'out_for_delivery',
    ];

    if (!allowedTestStatuses.includes(shipment.status)) {
      throw new Error(
        `Unexpected shipment status: ${shipment.status}. ` +
          `Expected one of: ${allowedTestStatuses.join(', ')}`,
      );
    }

    console.log('');
    console.log('Starting delivery transition test...');
    console.log('');

    /*
     * Resume-safe transition:
     *
     * picked_up
     *    ↓
     * in_transit
     *    ↓
     * out_for_delivery
     *    ↓
     * delivered
     */

    if (shipment.status === 'picked_up') {
      console.log('1/3 Shipment: picked_up → in_transit');

      await updateShipmentStatus(shipment._id.toString(), {
        status: 'in_transit',
        source: 'ADMIN',
      });

      console.log('✓ Shipment is now in_transit.');
    }

    let currentShipment = await Shipment.findById(shipment._id)
      .select('_id status')
      .lean();

    if (!currentShipment) {
      throw new Error('Shipment could not be reloaded.');
    }

    if (currentShipment.status === 'in_transit') {
      console.log('2/3 Shipment: in_transit → out_for_delivery');

      await updateShipmentStatus(shipment._id.toString(), {
        status: 'out_for_delivery',
        source: 'ADMIN',
      });

      console.log('✓ Shipment is now out_for_delivery.');
    }

    currentShipment = await Shipment.findById(shipment._id)
      .select('_id status')
      .lean();

    if (!currentShipment) {
      throw new Error('Shipment could not be reloaded.');
    }

    if (currentShipment.status === 'out_for_delivery') {
      console.log('3/3 Shipment: out_for_delivery → delivered');

      await updateShipmentStatus(shipment._id.toString(), {
        status: 'delivered',
        source: 'ADMIN',
      });

      console.log('✓ Shipment is now delivered.');
    }

    const finalShipment = await Shipment.findById(shipment._id)
      .select(
        '_id order status pickupAt deliveredAt trackingHistory',
      )
      .lean();

    const finalOrder = await Order.findById(order._id)
      .select('_id status salesFinalizedAt items')
      .lean();

    if (!finalShipment) {
      throw new Error('Final shipment could not be loaded.');
    }

    if (!finalOrder) {
      throw new Error('Final order could not be loaded.');
    }

    console.log('');
    console.log('========================================');
    console.log('DELIVERY TEST RESULT');
    console.log('========================================');

    console.log(`Shipment status: ${finalShipment.status}`);
    console.log(`Order status: ${finalOrder.status}`);

    console.log(
      `Sales finalized: ${
        finalOrder.salesFinalizedAt
          ? finalOrder.salesFinalizedAt.toISOString()
          : 'NO'
      }`,
    );

    console.log(
      `Delivered at: ${
        finalShipment.deliveredAt
          ? finalShipment.deliveredAt.toISOString()
          : 'NO'
      }`,
    );

    if (finalShipment.status !== 'delivered') {
      throw new Error(
        `Shipment did not reach delivered status. Current status: ${finalShipment.status}`,
      );
    }

    if (finalOrder.status !== 'delivered') {
      throw new Error(
        `Order did not reach delivered status. Current status: ${finalOrder.status}`,
      );
    }

    if (!finalOrder.salesFinalizedAt) {
      throw new Error(
        'Sales were NOT finalized. Check order-sales.service.ts.',
      );
    }

    const productIds = new Set<string>();

    for (const item of finalOrder.items) {
      if (item.type === 'PRODUCT' && item.product) {
        productIds.add(item.product.toString());
      }

      if (item.type === 'BUNDLE' && item.components) {
        for (const component of item.components) {
          if (component.product) {
            productIds.add(component.product.toString());
          }
        }
      }
    }

    const products = await Product.find({
      _id: {
        $in: Array.from(productIds),
      },
    })
      .select('_id name soldCount initialSoldCount')
      .lean();

    console.log('');
    console.log('Affected products:');

    if (products.length === 0) {
      console.log('- No matching products found.');
    } else {
      for (const product of products) {
        console.log(
          `- ${product.name} | soldCount=${product.soldCount} | initialSoldCount=${product.initialSoldCount}`,
        );
      }
    }

    console.log('');
    console.log('✓ Shipment delivery verified successfully.');
    console.log('✓ Order delivery verified successfully.');
    console.log('✓ Product sales finalization verified successfully.');
    console.log('✓ Best Sellers is now using actual delivered sales.');
  } finally {
    await mongoose.disconnect();
    console.log('');
    console.log('Disconnected from MongoDB.');
  }
};

run().catch((error) => {
  console.error('');
  console.error('Delivery test failed:', error);
  process.exit(1);
});