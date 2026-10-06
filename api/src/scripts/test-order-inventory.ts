import 'dotenv/config';

import mongoose, { Types } from 'mongoose';

import { Product } from '../models/product.model';
import { ProductVariant } from '../models/product-variant.model';
import { Order } from '../models/order.model';
import { Payment } from '../models/payment.model';
import {
  InventoryTransaction,
  InventoryTransactionType,
} from '../models/inventory-transaction.model';

import { confirmOrderWithSession } from '../services/order.service';

const TEST_PREFIX = 'ORDER_INVENTORY_TEST';

const assert = (condition: boolean, message: string) => {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
};

const createObjectId = () => new Types.ObjectId();

const buildShippingAddress = () => ({
  firstName: 'Inventory',
  lastName: 'Test',
  email: 'inventory-test@example.com',
  phone: '01700000000',

  division: createObjectId(),
  divisionName: 'Dhaka',

  district: createObjectId(),
  districtName: 'Dhaka',

  parentLocation: createObjectId(),
  parentLocationType: 'UPAZILA' as const,
  parentLocationName: 'Dhanmondi',

  area: createObjectId(),
  areaName: 'Dhanmondi Area',

  addressLine: 'Test Address, Dhanmondi, Dhaka',
  postalCode: '1209',

  latitude: 23.7461,
  longitude: 90.3742,
});

const buildShippingPolicy = () => ({
  type: 'STANDARD' as const,
  thresholdAmount: undefined,
  customerCharge: 60,
  reason: 'STANDARD_RATE' as const,

  codAdvance: {
    enabled: false,
    shippingZones: [],
    type: 'FIXED' as const,
    value: 0,
  },
});

const buildOrderBase = ({
  userId,
  item,
  paymentMethod = 'COD',
  totalAmount = 1000,
}: {
  userId: Types.ObjectId;
  item: Record<string, unknown>;
  paymentMethod?: 'COD' | 'SSLCOMMERZ' | 'BKASH';
  totalAmount?: number;
}) => ({
  user: userId,

  items: [item],

  shippingAddress: buildShippingAddress(),

  shippingZone: createObjectId(),

  estimatedDelivery: {
    minDays: 2,
    maxDays: 4,
  },

  shippingPolicy: buildShippingPolicy(),

  customerShippingCharge: 60,

  totalWeight: 100,

  subtotal: totalAmount,

  discountAmount: 0,

  totalAmount,

  paymentMethod,

  advanceAmount: 0,

  paidAmount: paymentMethod === 'COD' ? 0 : totalAmount,

  codAmount: paymentMethod === 'COD' ? totalAmount : 0,

  status: 'pending' as const,

  risk: {
    level: 'LOW' as const,
    score: 0,
    status: 'PENDING' as const,
    reasons: [],
  },

  trackingHistory: [
    {
      status: 'pending',
      source: 'SYSTEM' as const,
      note: `${TEST_PREFIX}: test order created`,
      timestamp: new Date(),
    },
  ],
});

const run = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI is not configured');
  }

  await mongoose.connect(mongoUri);

  console.log('Connected to MongoDB.');
  console.log('');
  console.log('========================================');
  console.log('ORDER ↔ INVENTORY INTEGRATION TEST');
  console.log('========================================');

  const userId = createObjectId();

  const productIds: Types.ObjectId[] = [];
  const variantIds: Types.ObjectId[] = [];
  const orderIds: Types.ObjectId[] = [];
  const paymentIds: Types.ObjectId[] = [];

  try {
    /* ================================================================ */
    /* 1. CREATE TEST PRODUCT + VARIANT                                */
    /* ================================================================ */

    console.log('Preparing test inventory...');

    const product = await Product.create({
      name: `${TEST_PREFIX} Product`,
      slug: `${TEST_PREFIX.toLowerCase()}-${Date.now()}`,
      status: 'active',
      condition: 'new',
    });

    productIds.push(product._id);

    const variant = await ProductVariant.create({
      product: product._id,
      sku: `${TEST_PREFIX}-VARIANT-${Date.now()}`,
      price: 1000,
      buyingPrice: 500,
      stockQuantity: 20,
      lowStockThreshold: 5,
      unitName: 'pcs',
      weight: 100,
      isActive: true,
    });

    variantIds.push(variant._id);

    console.log(
      `✓ Test variant created with stock: ${variant.stockQuantity}`,
    );
    console.log('');

    /* ================================================================ */
    /* 2. COD CONFIRMATION                                              */
    /* ================================================================ */

    console.log('1/8 Testing COD order confirmation...');

    const codOrder = await Order.create(
      buildOrderBase({
        userId,
        item: {
          type: 'PRODUCT',
          product: product._id,
          variant: variant._id,
          name: `${TEST_PREFIX} Product`,
          sku: variant.sku,
          price: 1000,
          quantity: 2,
          weight: 100,
          components: [],
        },
        paymentMethod: 'COD',
        totalAmount: 2000,
      }),
    );

    orderIds.push(codOrder._id);

    const codSession = await mongoose.startSession();

    try {
      const confirmedCodOrder = await codSession.withTransaction(
        async () => {
          return confirmOrderWithSession(
            codOrder._id.toString(),
            codSession,
            `${TEST_PREFIX}: COD confirmation`,
          );
        },
      );

      assert(
        confirmedCodOrder.status === 'confirmed',
        'COD order should be confirmed',
      );

      console.log('✓ COD confirmation executed');
    } finally {
      await codSession.endSession();
    }

    console.log('');

    /* ================================================================ */
    /* 3. VERIFY PRODUCT STOCK + LEDGER                                */
    /* ================================================================ */

    console.log('2/8 Verifying product stock deduction...');

    let currentVariant = await ProductVariant.findById(variant._id)
      .select('_id stockQuantity')
      .lean();

    assert(
      !!currentVariant,
      'Variant should exist after COD confirmation',
    );

    assert(
      currentVariant!.stockQuantity === 18,
      `Expected stock 18 after COD confirmation, received ${currentVariant!.stockQuantity}`,
    );

    const codTransactions = await InventoryTransaction.find({
      variant: variant._id,
      order: codOrder._id,
    })
      .sort({ createdAt: 1 })
      .lean();

    assert(
      codTransactions.length === 1,
      `Expected 1 COD inventory transaction, received ${codTransactions.length}`,
    );

    assert(
      codTransactions[0].type ===
        InventoryTransactionType.ORDER_DEDUCTION,
      'COD transaction should be ORDER_DEDUCTION',
    );

    assert(
      codTransactions[0].quantity === 2,
      `Expected deduction quantity 2, received ${codTransactions[0].quantity}`,
    );

    assert(
      codTransactions[0].previousStock === 20 &&
        codTransactions[0].newStock === 18,
      'COD ledger stock transition should be 20 → 18',
    );

    const confirmedCodOrder = await Order.findById(codOrder._id)
      .select('_id status')
      .lean();

    assert(
      !!confirmedCodOrder,
      'Confirmed COD order should exist',
    );

    assert(
      confirmedCodOrder!.status === 'confirmed',
      'COD order should be confirmed',
    );

    console.log('✓ Stock deduction verified: 20 → 18');
    console.log('✓ ORDER_DEDUCTION ledger verified');
    console.log('');

    /* ================================================================ */
    /* 4. DUPLICATE CONFIRMATION PROTECTION                            */
    /* ================================================================ */

    console.log('3/8 Testing duplicate confirmation protection...');

    let duplicateConfirmationFailed = false;

    const duplicateSession = await mongoose.startSession();

    try {
      try {
        await duplicateSession.withTransaction(async () => {
          await confirmOrderWithSession(
            codOrder._id.toString(),
            duplicateSession,
          );
        });
      } catch (error) {
        if (
          error instanceof Error &&
          error.message === 'ORDER_NOT_CONFIRMABLE'
        ) {
          duplicateConfirmationFailed = true;
        } else {
          throw error;
        }
      }
    } finally {
      await duplicateSession.endSession();
    }

    assert(
      duplicateConfirmationFailed,
      'Already confirmed order must not be confirmed again',
    );

    currentVariant = await ProductVariant.findById(variant._id)
      .select('_id stockQuantity')
      .lean();

    assert(
      !!currentVariant,
      'Variant should exist after duplicate confirmation test',
    );

    assert(
      currentVariant!.stockQuantity === 18,
      `Duplicate confirmation must not deduct stock again. Received ${currentVariant!.stockQuantity}`,
    );

    const duplicateTransactions =
      await InventoryTransaction.countDocuments({
        variant: variant._id,
        order: codOrder._id,
      });

    assert(
      duplicateTransactions === 1,
      `Duplicate confirmation must not create another ledger entry. Received ${duplicateTransactions}`,
    );

    console.log('✓ Duplicate confirmation rejected');
    console.log('✓ Stock remained 18');
    console.log('✓ No duplicate inventory transaction');
    console.log('');

    /* ================================================================ */
    /* 5. ONLINE PAYMENT CONFIRMATION                                  */
    /* ================================================================ */

    console.log('4/8 Testing online paid order confirmation...');

    const onlineOrder = await Order.create(
      buildOrderBase({
        userId,
        item: {
          type: 'PRODUCT',
          product: product._id,
          variant: variant._id,
          name: `${TEST_PREFIX} Product`,
          sku: variant.sku,
          price: 1000,
          quantity: 3,
          weight: 100,
          components: [],
        },
        paymentMethod: 'SSLCOMMERZ',
        totalAmount: 3000,
      }),
    );

    orderIds.push(onlineOrder._id);

    const payment = await Payment.create({
      order: onlineOrder._id,
      user: userId,
      paymentType: 'FULL_PAYMENT',
      amount: 3000,
      currency: 'BDT',
      gateway: 'sslcommerz',
      status: 'paid',
      transactionId: `${TEST_PREFIX}-PAY-${Date.now()}`,
      gatewayTransactionId: `${TEST_PREFIX}-GW-${Date.now()}`,
      paidAt: new Date(),
    });

    paymentIds.push(payment._id);

    const onlineSession = await mongoose.startSession();

    try {
      await onlineSession.withTransaction(async () => {
        await confirmOrderWithSession(
          onlineOrder._id.toString(),
          onlineSession,
          `${TEST_PREFIX}: online payment confirmation`,
        );
      });
    } finally {
      await onlineSession.endSession();
    }

    const confirmedOnlineOrder = await Order.findById(
      onlineOrder._id,
    )
      .select('_id status')
      .lean();

    assert(
      !!confirmedOnlineOrder,
      'Online order should exist after confirmation',
    );

    assert(
      confirmedOnlineOrder!.status === 'confirmed',
      'Paid online order should be confirmed',
    );

    currentVariant = await ProductVariant.findById(variant._id)
      .select('_id stockQuantity')
      .lean();

    assert(
      !!currentVariant,
      'Variant should exist after online confirmation',
    );

    assert(
      currentVariant!.stockQuantity === 15,
      `Expected stock 15 after online confirmation, received ${currentVariant!.stockQuantity}`,
    );

    const onlineTransactions = await InventoryTransaction.find({
      variant: variant._id,
      order: onlineOrder._id,
    }).lean();

    assert(
      onlineTransactions.length === 1,
      'Online order should create exactly one inventory transaction',
    );

    assert(
      onlineTransactions[0].type ===
        InventoryTransactionType.ORDER_DEDUCTION,
      'Online order ledger should be ORDER_DEDUCTION',
    );

    assert(
      onlineTransactions[0].quantity === 3,
      'Online order should deduct quantity 3',
    );

    console.log('✓ Payment verified');
    console.log('✓ Online order confirmed');
    console.log('✓ Stock deduction verified: 18 → 15');
    console.log('');

    /* ================================================================ */
    /* 6. INSUFFICIENT PRODUCT STOCK ROLLBACK                          */
    /* ================================================================ */

    console.log('5/8 Testing insufficient product stock rollback...');

    const insufficientOrder = await Order.create(
      buildOrderBase({
        userId,
        item: {
          type: 'PRODUCT',
          product: product._id,
          variant: variant._id,
          name: `${TEST_PREFIX} Product`,
          sku: variant.sku,
          price: 1000,
          quantity: 100,
          weight: 100,
          components: [],
        },
        paymentMethod: 'COD',
        totalAmount: 100000,
      }),
    );

    orderIds.push(insufficientOrder._id);

    const beforeInsufficientStock = await ProductVariant.findById(
      variant._id,
    )
      .select('_id stockQuantity')
      .lean();

    assert(
      !!beforeInsufficientStock,
      'Variant should exist before insufficient-stock test',
    );

    const beforeInsufficientLedgerCount =
      await InventoryTransaction.countDocuments({
        variant: variant._id,
        order: insufficientOrder._id,
      });

    let insufficientProductFailed = false;

    const insufficientSession = await mongoose.startSession();

    try {
      try {
        await insufficientSession.withTransaction(async () => {
          await confirmOrderWithSession(
            insufficientOrder._id.toString(),
            insufficientSession,
          );
        });
      } catch (error) {
        if (
          error instanceof Error &&
          error.message === 'INSUFFICIENT_STOCK'
        ) {
          insufficientProductFailed = true;
        } else {
          throw error;
        }
      }
    } finally {
      await insufficientSession.endSession();
    }

    assert(
      insufficientProductFailed,
      'Insufficient product stock must reject confirmation',
    );

    const afterInsufficientStock = await ProductVariant.findById(
      variant._id,
    )
      .select('_id stockQuantity')
      .lean();

    assert(
      !!afterInsufficientStock,
      'Variant should exist after insufficient-stock rollback',
    );

    assert(
      afterInsufficientStock!.stockQuantity ===
        beforeInsufficientStock!.stockQuantity,
      `Stock should remain ${beforeInsufficientStock!.stockQuantity}, received ${afterInsufficientStock!.stockQuantity}`,
    );

    const afterInsufficientLedgerCount =
      await InventoryTransaction.countDocuments({
        variant: variant._id,
        order: insufficientOrder._id,
      });

    assert(
      afterInsufficientLedgerCount ===
        beforeInsufficientLedgerCount,
      'Failed confirmation must not create inventory ledger entry',
    );

    const unchangedInsufficientOrder = await Order.findById(
      insufficientOrder._id,
    )
      .select('_id status')
      .lean();

    assert(
      !!unchangedInsufficientOrder,
      'Insufficient-stock order should still exist',
    );

    assert(
      unchangedInsufficientOrder!.status === 'pending',
      'Failed insufficient-stock order must remain pending',
    );

    console.log('✓ Insufficient stock rejected');
    console.log('✓ Stock unchanged');
    console.log('✓ No inventory ledger created');
    console.log('✓ Order remained pending');
    console.log('');

    /* ================================================================ */
    /* 7. BUNDLE STOCK + ROLLBACK                                      */
    /* ================================================================ */

    console.log('6/8 Testing bundle stock deduction...');

    const bundleProductA = await Product.create({
      name: `${TEST_PREFIX} Bundle Product A`,
      slug: `${TEST_PREFIX.toLowerCase()}-bundle-a-${Date.now()}`,
      status: 'active',
      condition: 'new',
    });

    const bundleProductB = await Product.create({
      name: `${TEST_PREFIX} Bundle Product B`,
      slug: `${TEST_PREFIX.toLowerCase()}-bundle-b-${Date.now()}`,
      status: 'active',
      condition: 'new',
    });

    productIds.push(bundleProductA._id, bundleProductB._id);

    const bundleVariantA = await ProductVariant.create({
      product: bundleProductA._id,
      sku: `${TEST_PREFIX}-BUNDLE-A-${Date.now()}`,
      price: 500,
      buyingPrice: 250,
      stockQuantity: 10,
      lowStockThreshold: 3,
      unitName: 'pcs',
      weight: 100,
      isActive: true,
    });

    const bundleVariantB = await ProductVariant.create({
      product: bundleProductB._id,
      sku: `${TEST_PREFIX}-BUNDLE-B-${Date.now()}`,
      price: 600,
      buyingPrice: 300,
      stockQuantity: 12,
      lowStockThreshold: 3,
      unitName: 'pcs',
      weight: 120,
      isActive: true,
    });

    variantIds.push(bundleVariantA._id, bundleVariantB._id);

    const bundleOrder = await Order.create(
      buildOrderBase({
        userId,
        item: {
          type: 'BUNDLE',
          bundle: createObjectId(),
          name: `${TEST_PREFIX} Bundle`,
          sku: `${TEST_PREFIX}-BUNDLE`,
          price: 1500,
          quantity: 2,
          weight: 220,

          components: [
            {
              product: bundleProductA._id,
              variant: bundleVariantA._id,
              productName: `${TEST_PREFIX} Bundle Product A`,
              variantSku: bundleVariantA.sku,
              unitPrice: 500,
              quantity: 2,
              weight: 100,
            },
            {
              product: bundleProductB._id,
              variant: bundleVariantB._id,
              productName: `${TEST_PREFIX} Bundle Product B`,
              variantSku: bundleVariantB.sku,
              unitPrice: 600,
              quantity: 1,
              weight: 120,
            },
          ],
        },
        paymentMethod: 'COD',
        totalAmount: 3000,
      }),
    );

    orderIds.push(bundleOrder._id);

    const bundleSession = await mongoose.startSession();

    try {
      await bundleSession.withTransaction(async () => {
        await confirmOrderWithSession(
          bundleOrder._id.toString(),
          bundleSession,
          `${TEST_PREFIX}: bundle confirmation`,
        );
      });
    } finally {
      await bundleSession.endSession();
    }

    const afterBundleA = await ProductVariant.findById(
      bundleVariantA._id,
    )
      .select('_id stockQuantity')
      .lean();

    const afterBundleB = await ProductVariant.findById(
      bundleVariantB._id,
    )
      .select('_id stockQuantity')
      .lean();

    assert(
      !!afterBundleA && !!afterBundleB,
      'Bundle variants should exist after confirmation',
    );

    /*
     * Bundle quantity = 2
     *
     * Component A = 2 × 2 = 4
     * Component B = 1 × 2 = 2
     */

    assert(
      afterBundleA!.stockQuantity === 6,
      `Bundle component A expected stock 6, received ${afterBundleA!.stockQuantity}`,
    );

    assert(
      afterBundleB!.stockQuantity === 10,
      `Bundle component B expected stock 10, received ${afterBundleB!.stockQuantity}`,
    );

    const bundleTransactions = await InventoryTransaction.find({
      order: bundleOrder._id,
    }).lean();

    assert(
      bundleTransactions.length === 2,
      `Bundle should create 2 inventory transactions, received ${bundleTransactions.length}`,
    );

    const bundleTransactionA = bundleTransactions.find(
      (transaction) =>
        transaction.variant.toString() ===
        bundleVariantA._id.toString(),
    );

    const bundleTransactionB = bundleTransactions.find(
      (transaction) =>
        transaction.variant.toString() ===
        bundleVariantB._id.toString(),
    );

    assert(
      !!bundleTransactionA,
      'Bundle component A transaction should exist',
    );

    assert(
      !!bundleTransactionB,
      'Bundle component B transaction should exist',
    );

    assert(
      bundleTransactionA!.quantity === 4,
      `Bundle component A expected deduction 4, received ${bundleTransactionA!.quantity}`,
    );

    assert(
      bundleTransactionB!.quantity === 2,
      `Bundle component B expected deduction 2, received ${bundleTransactionB!.quantity}`,
    );

    assert(
      bundleTransactionA!.type ===
        InventoryTransactionType.ORDER_DEDUCTION &&
        bundleTransactionB!.type ===
          InventoryTransactionType.ORDER_DEDUCTION,
      'Bundle transactions should both be ORDER_DEDUCTION',
    );

    console.log('✓ Bundle component A deducted: 10 → 6');
    console.log('✓ Bundle component B deducted: 12 → 10');
    console.log('✓ Two ORDER_DEDUCTION ledger entries created');
    console.log('');

    /* ================================================================ */
    /* 8. BUNDLE PARTIAL FAILURE ROLLBACK                              */
    /* ================================================================ */

    console.log('7/8 Testing bundle partial-failure rollback...');

    /*
     * Component A has enough stock.
     * Component B intentionally has insufficient stock.
     *
     * A must NOT remain deducted after B fails.
     */

    await ProductVariant.updateOne(
      { _id: bundleVariantA._id },
      {
        $set: {
          stockQuantity: 6,
        },
      },
    );

    await ProductVariant.updateOne(
      { _id: bundleVariantB._id },
      {
        $set: {
          stockQuantity: 1,
        },
      },
    );

    const failingBundleOrder = await Order.create(
      buildOrderBase({
        userId,
        item: {
          type: 'BUNDLE',
          bundle: createObjectId(),
          name: `${TEST_PREFIX} Failing Bundle`,
          sku: `${TEST_PREFIX}-FAILING-BUNDLE`,
          price: 1500,
          quantity: 2,
          weight: 220,

          components: [
            {
              product: bundleProductA._id,
              variant: bundleVariantA._id,
              productName: `${TEST_PREFIX} Bundle Product A`,
              variantSku: bundleVariantA.sku,
              unitPrice: 500,
              quantity: 2,
              weight: 100,
            },
            {
              product: bundleProductB._id,
              variant: bundleVariantB._id,
              productName: `${TEST_PREFIX} Bundle Product B`,
              variantSku: bundleVariantB.sku,
              unitPrice: 600,
              quantity: 1,
              weight: 120,
            },
          ],
        },
        paymentMethod: 'COD',
        totalAmount: 3000,
      }),
    );

    orderIds.push(failingBundleOrder._id);

    let bundleFailureCaught = false;

    const failingBundleSession = await mongoose.startSession();

    try {
      try {
        await failingBundleSession.withTransaction(async () => {
          await confirmOrderWithSession(
            failingBundleOrder._id.toString(),
            failingBundleSession,
          );
        });
      } catch (error) {
        if (
          error instanceof Error &&
          error.message === 'INSUFFICIENT_STOCK'
        ) {
          bundleFailureCaught = true;
        } else {
          throw error;
        }
      }
    } finally {
      await failingBundleSession.endSession();
    }

    assert(
      bundleFailureCaught,
      'Bundle confirmation should fail when a component has insufficient stock',
    );

    const rollbackBundleA = await ProductVariant.findById(
      bundleVariantA._id,
    )
      .select('_id stockQuantity')
      .lean();

    const rollbackBundleB = await ProductVariant.findById(
      bundleVariantB._id,
    )
      .select('_id stockQuantity')
      .lean();

    assert(
      !!rollbackBundleA && !!rollbackBundleB,
      'Bundle variants should exist after rollback',
    );

    assert(
      rollbackBundleA!.stockQuantity === 6,
      `Bundle component A must rollback to 6, received ${rollbackBundleA!.stockQuantity}`,
    );

    assert(
      rollbackBundleB!.stockQuantity === 1,
      `Bundle component B must remain 1, received ${rollbackBundleB!.stockQuantity}`,
    );

    const failedBundleTransactions =
      await InventoryTransaction.countDocuments({
        order: failingBundleOrder._id,
      });

    assert(
      failedBundleTransactions === 0,
      `Failed bundle confirmation must create 0 ledger entries, received ${failedBundleTransactions}`,
    );

    const failedBundleOrderState = await Order.findById(
      failingBundleOrder._id,
    )
      .select('_id status')
      .lean();

    assert(
      !!failedBundleOrderState,
      'Failed bundle order should still exist',
    );

    assert(
      failedBundleOrderState!.status === 'pending',
      'Failed bundle order must remain pending',
    );

    console.log('✓ Bundle failure correctly rejected');
    console.log('✓ Component A deduction rolled back');
    console.log('✓ Component B remained unchanged');
    console.log('✓ No ledger entries remained');
    console.log('');

    /* ================================================================ */
    /* 9. FINAL TRANSACTION ROLLBACK                                   */
    /* ================================================================ */

    console.log('8/8 Testing forced transaction rollback...');

    const rollbackOrder = await Order.create(
      buildOrderBase({
        userId,
        item: {
          type: 'PRODUCT',
          product: product._id,
          variant: variant._id,
          name: `${TEST_PREFIX} Product`,
          sku: variant.sku,
          price: 1000,
          quantity: 2,
          weight: 100,
          components: [],
        },
        paymentMethod: 'COD',
        totalAmount: 2000,
      }),
    );

    orderIds.push(rollbackOrder._id);

    const beforeRollbackVariant = await ProductVariant.findById(
      variant._id,
    )
      .select('_id stockQuantity')
      .lean();

    assert(
      !!beforeRollbackVariant,
      'Variant should exist before forced rollback test',
    );

    const beforeRollbackLedgerCount =
      await InventoryTransaction.countDocuments({
        order: rollbackOrder._id,
      });

    let forcedRollbackCaught = false;

    const rollbackSession = await mongoose.startSession();

    try {
      try {
        await rollbackSession.withTransaction(async () => {
          await confirmOrderWithSession(
            rollbackOrder._id.toString(),
            rollbackSession,
          );

          /*
           * At this point:
           *
           * stock deducted
           * inventory ledger created
           * order changed to confirmed
           *
           * Force transaction failure.
           */

          throw new Error('FORCED_ORDER_INVENTORY_ROLLBACK');
        });
      } catch (error) {
        if (
          error instanceof Error &&
          error.message === 'FORCED_ORDER_INVENTORY_ROLLBACK'
        ) {
          forcedRollbackCaught = true;
        } else {
          throw error;
        }
      }
    } finally {
      await rollbackSession.endSession();
    }

    assert(
      forcedRollbackCaught,
      'Forced rollback error should be caught',
    );

    const afterRollbackVariant = await ProductVariant.findById(
      variant._id,
    )
      .select('_id stockQuantity')
      .lean();

    assert(
      !!afterRollbackVariant,
      'Variant should exist after forced rollback',
    );

    assert(
      afterRollbackVariant!.stockQuantity ===
        beforeRollbackVariant!.stockQuantity,
      `Stock rollback failed. Expected ${beforeRollbackVariant!.stockQuantity}, received ${afterRollbackVariant!.stockQuantity}`,
    );

    const afterRollbackLedgerCount =
      await InventoryTransaction.countDocuments({
        order: rollbackOrder._id,
      });

    assert(
      afterRollbackLedgerCount === beforeRollbackLedgerCount,
      `Ledger rollback failed. Expected ${beforeRollbackLedgerCount}, received ${afterRollbackLedgerCount}`,
    );

    const rollbackOrderState = await Order.findById(
      rollbackOrder._id,
    )
      .select('_id status')
      .lean();

    assert(
      !!rollbackOrderState,
      'Rollback order should still exist',
    );

    assert(
      rollbackOrderState!.status === 'pending',
      'Order should remain pending after transaction rollback',
    );

    console.log('✓ Forced transaction rollback passed');
    console.log('✓ Stock mutation rolled back');
    console.log('✓ Inventory ledger rolled back');
    console.log('✓ Order status rolled back');
    console.log('');

    /* ================================================================ */
    /* SUCCESS                                                          */
    /* ================================================================ */

    console.log('========================================');
    console.log('ORDER ↔ INVENTORY TEST RESULT');
    console.log('========================================');

    console.log('✓ COD_CONFIRMATION');
    console.log('✓ PRODUCT_STOCK_DEDUCTION');
    console.log('✓ DUPLICATE_CONFIRMATION_PROTECTION');
    console.log('✓ ONLINE_PAYMENT_CONFIRMATION');
    console.log('✓ INSUFFICIENT_PRODUCT_STOCK_ROLLBACK');
    console.log('✓ BUNDLE_STOCK_DEDUCTION');
    console.log('✓ BUNDLE_PARTIAL_FAILURE_ROLLBACK');
    console.log('✓ TRANSACTION_ROLLBACK');
    console.log('');
    console.log('✓ ALL ORDER ↔ INVENTORY TESTS PASSED');
  } finally {
    /* ================================================================ */
    /* CLEANUP                                                          */
    /* ================================================================ */

    if (paymentIds.length > 0) {
      await Payment.deleteMany({
        _id: { $in: paymentIds },
      });
    }

    if (orderIds.length > 0) {
      await InventoryTransaction.deleteMany({
        order: { $in: orderIds },
      });

      await Order.deleteMany({
        _id: { $in: orderIds },
      });
    }

    if (variantIds.length > 0) {
      await InventoryTransaction.deleteMany({
        variant: { $in: variantIds },
      });

      await ProductVariant.deleteMany({
        _id: { $in: variantIds },
      });
    }

    if (productIds.length > 0) {
      await Product.deleteMany({
        _id: { $in: productIds },
      });
    }

    console.log('');
    console.log('Temporary order/inventory test data cleaned up.');

    await mongoose.disconnect();

    console.log('Disconnected from MongoDB.');
  }
};

run().catch((error) => {
  console.error('');
  console.error(
    'Order ↔ Inventory integration test failed:',
    error,
  );

  process.exit(1);
});