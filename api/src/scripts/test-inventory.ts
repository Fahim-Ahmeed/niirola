import 'dotenv/config';

import mongoose, { Types } from 'mongoose';

import { Product } from '../models/product.model';
import { ProductVariant } from '../models/product-variant.model';
import {
  InventoryTransaction,
  InventoryTransactionType,
} from '../models/inventory-transaction.model';
import inventoryService from '../services/inventory.service';

const TEST_PREFIX = 'INVENTORY_TEST';

const assert = (condition: boolean, message: string) => {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
};

const run = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI is not configured');
  }

  await mongoose.connect(mongoUri);

  console.log('Connected to MongoDB.');
  console.log('');
  console.log('========================================');
  console.log('INVENTORY SERVICE TEST');
  console.log('========================================');

  let productId!: Types.ObjectId;
let variantId!: Types.ObjectId;

  const testOrderId = new Types.ObjectId();

  try {
    /* ---------------------------------------------------------------------- */
    /* 1. Create temporary test product                                      */
    /* ---------------------------------------------------------------------- */

    const product = await Product.create({
      name: `${TEST_PREFIX} Product`,
      slug: `${TEST_PREFIX.toLowerCase()}-${Date.now()}`,
      status: 'active',
      condition: 'new',
    });

    productId = product._id;

    console.log('✓ Temporary test product created.');

    /* ---------------------------------------------------------------------- */
    /* 2. Create temporary test variant                                      */
    /* ---------------------------------------------------------------------- */

    const variant = await ProductVariant.create({
      product: product._id,
      sku: `${TEST_PREFIX}-${Date.now()}`,
      price: 1000,
      buyingPrice: 500,
      stockQuantity: 10,
      lowStockThreshold: 5,
      unitName: 'pcs',
      weight: 100,
      isActive: true,
    });

    variantId = variant._id;

    console.log(`✓ Temporary test variant created.`);
    console.log(`  Initial stock: ${variant.stockQuantity}`);
    console.log('');

    /* ---------------------------------------------------------------------- */
    /* 3. RESTOCK                                                             */
    /* ---------------------------------------------------------------------- */

    console.log('1/7 Testing RESTOCK...');

    await inventoryService.restock({
      variantId,
      quantity: 10,
      reason: `${TEST_PREFIX}: restock test`,
      note: 'Automated inventory test',
    });

    let currentVariant = await ProductVariant.findById(variantId)
      .select('_id stockQuantity')
      .lean();

    assert(
      !!currentVariant,
      'Variant should exist after restock',
    );

    assert(
      currentVariant!.stockQuantity === 20,
      `Expected stock 20, received ${currentVariant!.stockQuantity}`,
    );

    console.log('✓ RESTOCK passed: 10 → 20');
    console.log('');

    /* ---------------------------------------------------------------------- */
    /* 4. ORDER DEDUCTION                                                     */
    /* ---------------------------------------------------------------------- */

    console.log('2/7 Testing ORDER_DEDUCTION...');

    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        await inventoryService.deductForOrder({
          variantId,
          quantity: 3,
          orderId: testOrderId,
          session,
          reason: `${TEST_PREFIX}: deduction test`,
        });
      });
    } finally {
      await session.endSession();
    }

    currentVariant = await ProductVariant.findById(variantId)
      .select('_id stockQuantity')
      .lean();

    assert(
      !!currentVariant,
      'Variant should exist after deduction',
    );

    assert(
      currentVariant!.stockQuantity === 17,
      `Expected stock 17, received ${currentVariant!.stockQuantity}`,
    );

    console.log('✓ ORDER_DEDUCTION passed: 20 → 17');
    console.log('');

    /* ---------------------------------------------------------------------- */
    /* 5. INSUFFICIENT STOCK                                                  */
    /* ---------------------------------------------------------------------- */

    console.log('3/7 Testing INSUFFICIENT_STOCK...');

    let insufficientStockFailed = false;

    const insufficientSession = await mongoose.startSession();

    try {
      await insufficientSession.withTransaction(async () => {
        try {
          await inventoryService.deductForOrder({
            variantId,
            quantity: 100,
            orderId: new Types.ObjectId(),
            session: insufficientSession,
            reason: `${TEST_PREFIX}: insufficient stock test`,
          });
        } catch (error) {
          insufficientStockFailed = true;
          throw error;
        }
      });
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === 'INSUFFICIENT_STOCK'
      ) {
        // Expected.
      } else {
        throw error;
      }
    } finally {
      await insufficientSession.endSession();
    }

    assert(
      insufficientStockFailed,
      'Insufficient stock operation should fail',
    );

    currentVariant = await ProductVariant.findById(variantId)
      .select('_id stockQuantity')
      .lean();

    assert(
      !!currentVariant,
      'Variant should still exist',
    );

    assert(
      currentVariant!.stockQuantity === 17,
      `Stock must remain 17 after failed deduction, received ${currentVariant!.stockQuantity}`,
    );

    console.log('✓ INSUFFICIENT_STOCK passed');
    console.log('✓ Stock remained unchanged at 17');
    console.log('');

    /* ---------------------------------------------------------------------- */
    /* 6. ORDER CANCELLATION / RESTORE                                       */
    /* ---------------------------------------------------------------------- */

    console.log('4/7 Testing ORDER_CANCELLATION restore...');

    const restoreSession = await mongoose.startSession();

    try {
      await restoreSession.withTransaction(async () => {
        await inventoryService.restoreForOrder({
          variantId,
          quantity: 3,
          orderId: testOrderId,
          session: restoreSession,
          reason: `${TEST_PREFIX}: restore test`,
        });
      });
    } finally {
      await restoreSession.endSession();
    }

    currentVariant = await ProductVariant.findById(variantId)
      .select('_id stockQuantity')
      .lean();

    assert(
      !!currentVariant,
      'Variant should exist after restore',
    );

    assert(
      currentVariant!.stockQuantity === 20,
      `Expected stock 20 after restore, received ${currentVariant!.stockQuantity}`,
    );

    console.log('✓ ORDER_CANCELLATION passed: 17 → 20');
    console.log('');

    /* ---------------------------------------------------------------------- */
    /* 7. POSITIVE ADJUSTMENT                                                 */
    /* ---------------------------------------------------------------------- */

    console.log('5/7 Testing positive ADJUSTMENT...');

    await inventoryService.adjust({
      variantId,
      quantity: 5,
      reason: `${TEST_PREFIX}: positive adjustment`,
      note: 'Automated inventory test',
    });

    currentVariant = await ProductVariant.findById(variantId)
      .select('_id stockQuantity')
      .lean();

    assert(
      !!currentVariant,
      'Variant should exist after positive adjustment',
    );

    assert(
      currentVariant!.stockQuantity === 25,
      `Expected stock 25, received ${currentVariant!.stockQuantity}`,
    );

    console.log('✓ Positive ADJUSTMENT passed: 20 → 25');
    console.log('');

    /* ---------------------------------------------------------------------- */
    /* 8. NEGATIVE ADJUSTMENT                                                 */
    /* ---------------------------------------------------------------------- */

    console.log('6/7 Testing negative ADJUSTMENT...');

    await inventoryService.adjust({
      variantId,
      quantity: -2,
      reason: `${TEST_PREFIX}: negative adjustment`,
      note: 'Automated inventory test',
    });

    currentVariant = await ProductVariant.findById(variantId)
      .select('_id stockQuantity')
      .lean();

    assert(
      !!currentVariant,
      'Variant should exist after negative adjustment',
    );

    assert(
      currentVariant!.stockQuantity === 23,
      `Expected stock 23, received ${currentVariant!.stockQuantity}`,
    );

    console.log('✓ Negative ADJUSTMENT passed: 25 → 23');
    console.log('');

    /* ---------------------------------------------------------------------- */
    /* 9. INVALID NEGATIVE ADJUSTMENT                                        */
    /* ---------------------------------------------------------------------- */

    console.log('7/7 Testing adjustment below zero...');

    let belowZeroFailed = false;

    try {
      await inventoryService.adjust({
        variantId,
        quantity: -100,
        reason: `${TEST_PREFIX}: below zero test`,
      });
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === 'INSUFFICIENT_STOCK'
      ) {
        belowZeroFailed = true;
      } else {
        throw error;
      }
    }

    assert(
      belowZeroFailed,
      'Adjustment below zero should fail',
    );

    currentVariant = await ProductVariant.findById(variantId)
      .select('_id stockQuantity')
      .lean();

    assert(
      !!currentVariant,
      'Variant should still exist after failed adjustment',
    );

    assert(
      currentVariant!.stockQuantity === 23,
      `Stock must remain 23 after failed adjustment, received ${currentVariant!.stockQuantity}`,
    );

    console.log('✓ Below-zero adjustment correctly rejected');
    console.log('✓ Stock remained unchanged at 23');
    console.log('');

    /* ---------------------------------------------------------------------- */
    /* 10. Ledger verification                                                */
    /* ---------------------------------------------------------------------- */

    console.log('Verifying inventory ledger...');

    const transactions = await InventoryTransaction.find({
      variant: variantId,
    })
      .sort({ createdAt: 1 })
      .lean();

    assert(
      transactions.length === 5,
      `Expected 5 inventory transactions, received ${transactions.length}`,
    );

    const expectedTypes = [
      InventoryTransactionType.RESTOCK,
      InventoryTransactionType.ORDER_DEDUCTION,
      InventoryTransactionType.ORDER_CANCELLATION,
      InventoryTransactionType.ADJUSTMENT,
      InventoryTransactionType.ADJUSTMENT,
    ];

    transactions.forEach((transaction, index) => {
      assert(
        transaction.type === expectedTypes[index],
        `Transaction ${index + 1}: expected ${expectedTypes[index]}, received ${transaction.type}`,
      );
    });

    const expectedStockTransitions = [
      [10, 20],
      [20, 17],
      [17, 20],
      [20, 25],
      [25, 23],
    ];

    transactions.forEach((transaction, index) => {
      const [previousStock, newStock] =
        expectedStockTransitions[index];

      assert(
        transaction.previousStock === previousStock,
        `Transaction ${index + 1}: expected previousStock ${previousStock}, received ${transaction.previousStock}`,
      );

      assert(
        transaction.newStock === newStock,
        `Transaction ${index + 1}: expected newStock ${newStock}, received ${transaction.newStock}`,
      );
    });

    console.log('✓ Ledger transaction count verified: 5');
    console.log('✓ Ledger transaction types verified');
    console.log('✓ Ledger stock transitions verified');
    console.log('');

    /* ---------------------------------------------------------------------- */
    /* 11. Transaction rollback verification                                  */
    /* ---------------------------------------------------------------------- */

    console.log('Testing transaction rollback...');

    const beforeRollbackVariant = await ProductVariant.findById(
      variantId,
    )
      .select('_id stockQuantity')
      .lean();

    assert(
      !!beforeRollbackVariant,
      'Variant must exist before rollback test',
    );

    const beforeRollbackTransactionCount =
      await InventoryTransaction.countDocuments({
        variant: variantId,
      });

    const rollbackSession = await mongoose.startSession();

    try {
      try {
        await rollbackSession.withTransaction(async () => {
          await inventoryService.deductForOrder({
            variantId,
            quantity: 5,
            orderId: new Types.ObjectId(),
            session: rollbackSession,
            reason: `${TEST_PREFIX}: rollback test`,
          });

          /*
           * Force transaction failure after stock + ledger mutation.
           * MongoDB transaction should roll both back.
           */
          throw new Error('FORCED_INVENTORY_ROLLBACK');
        });
      } catch (error) {
        if (
          !(error instanceof Error) ||
          error.message !== 'FORCED_INVENTORY_ROLLBACK'
        ) {
          throw error;
        }
      }
    } finally {
      await rollbackSession.endSession();
    }

    const afterRollbackVariant = await ProductVariant.findById(
      variantId,
    )
      .select('_id stockQuantity')
      .lean();

    assert(
      !!afterRollbackVariant,
      'Variant must still exist after rollback',
    );

    assert(
      afterRollbackVariant!.stockQuantity ===
        beforeRollbackVariant!.stockQuantity,
      `Stock rollback failed. Expected ${beforeRollbackVariant!.stockQuantity}, received ${afterRollbackVariant!.stockQuantity}`,
    );

    const afterRollbackTransactionCount =
      await InventoryTransaction.countDocuments({
        variant: variantId,
      });

    assert(
      afterRollbackTransactionCount ===
        beforeRollbackTransactionCount,
      `Ledger rollback failed. Expected ${beforeRollbackTransactionCount} transactions, received ${afterRollbackTransactionCount}`,
    );

    console.log('✓ Transaction rollback passed');
    console.log('✓ Stock mutation rolled back');
    console.log('✓ Ledger mutation rolled back');
    console.log('');

    /* ---------------------------------------------------------------------- */
    /* SUCCESS                                                                */
    /* ---------------------------------------------------------------------- */

    console.log('========================================');
    console.log('INVENTORY TEST RESULT');
    console.log('========================================');

    console.log('✓ RESTOCK');
    console.log('✓ ORDER_DEDUCTION');
    console.log('✓ INSUFFICIENT_STOCK');
    console.log('✓ ORDER_CANCELLATION');
    console.log('✓ POSITIVE_ADJUSTMENT');
    console.log('✓ NEGATIVE_ADJUSTMENT');
    console.log('✓ BELOW_ZERO_PROTECTION');
    console.log('✓ LEDGER_VERIFICATION');
    console.log('✓ TRANSACTION_ROLLBACK');
    console.log('');
    console.log('✓ ALL INVENTORY TESTS PASSED');
  } finally {
    /* ---------------------------------------------------------------------- */
    /* Cleanup                                                                */
    /* ---------------------------------------------------------------------- */

    if (variantId) {
      await InventoryTransaction.deleteMany({
        variant: variantId,
      });

      await ProductVariant.deleteOne({
        _id: variantId,
      });
    }

    if (productId) {
      await Product.deleteOne({
        _id: productId,
      });
    }

    console.log('');
    console.log('Temporary inventory test data cleaned up.');

    await mongoose.disconnect();

    console.log('Disconnected from MongoDB.');
  }
};

run().catch((error) => {
  console.error('');
  console.error('Inventory test failed:', error);
  process.exit(1);
});