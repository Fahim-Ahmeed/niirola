
import mongoose, { ClientSession, Types } from 'mongoose';

import {
  InventoryTransaction,
  InventoryTransactionType,
} from '../models/inventory-transaction.model';
import { ProductVariant } from '../models/product-variant.model';

interface DeductForOrderInput {
  variantId: Types.ObjectId | string;
  quantity: number;
  orderId: Types.ObjectId | string;
  session: ClientSession;
  performedBy?: Types.ObjectId | string;
  reason?: string;
  note?: string;
}

interface RestoreForOrderInput {
  variantId: Types.ObjectId | string;
  quantity: number;
  orderId: Types.ObjectId | string;
  session: ClientSession;
  performedBy?: Types.ObjectId | string;
  reason?: string;
  note?: string;
}

interface RestockInput {
  variantId: Types.ObjectId | string;
  quantity: number;
  performedBy?: Types.ObjectId | string;
  session?: ClientSession;
  reason?: string;
  note?: string;
}

interface AdjustInput {
  variantId: Types.ObjectId | string;
  quantity: number;
  performedBy?: Types.ObjectId | string;
  session?: ClientSession;
  reason: string;
  note?: string;
}

class InventoryService {
  async deductForOrder({
    variantId,
    quantity,
    orderId,
    session,
    performedBy,
    reason = 'Order confirmation',
    note,
  }: DeductForOrderInput) {
    if (quantity <= 0) {
      throw new Error(
        'Inventory deduction quantity must be greater than 0',
      );
    }

    const variantObjectId = new mongoose.Types.ObjectId(variantId);
    const orderObjectId = new mongoose.Types.ObjectId(orderId);

    const variant = await ProductVariant.findOneAndUpdate(
      {
        _id: variantObjectId,
        stockQuantity: { $gte: quantity },
      },
      {
        $inc: {
          stockQuantity: -quantity,
        },
      },
      {
        returnDocument: 'before',
        session,
      },
    );

    if (!variant) {
      throw new Error('INSUFFICIENT_STOCK');
    }

    const previousStock = variant.stockQuantity;
    const newStock = previousStock - quantity;

    await InventoryTransaction.create(
      [
        {
          variant: variantObjectId,
          type: InventoryTransactionType.ORDER_DEDUCTION,
          quantity,
          previousStock,
          newStock,
          order: orderObjectId,
          performedBy: performedBy
            ? new mongoose.Types.ObjectId(performedBy)
            : undefined,
          reason,
          note,
        },
      ],
      { session },
    );

    return {
      variantId: variantObjectId,
      quantity,
      previousStock,
      newStock,
    };
  }

  async restoreForOrder({
    variantId,
    quantity,
    orderId,
    session,
    performedBy,
    reason = 'Order cancellation',
    note,
  }: RestoreForOrderInput) {
    if (quantity <= 0) {
      throw new Error(
        'Inventory restoration quantity must be greater than 0',
      );
    }

    const variantObjectId = new mongoose.Types.ObjectId(variantId);
    const orderObjectId = new mongoose.Types.ObjectId(orderId);

    const variant = await ProductVariant.findByIdAndUpdate(
      variantObjectId,
      {
        $inc: {
          stockQuantity: quantity,
        },
      },
      {
        returnDocument: 'before',
        session,
      },
    );

    if (!variant) {
      throw new Error('PRODUCT_VARIANT_NOT_FOUND');
    }

    const previousStock = variant.stockQuantity;
    const newStock = previousStock + quantity;

    await InventoryTransaction.create(
      [
        {
          variant: variantObjectId,
          type: InventoryTransactionType.ORDER_CANCELLATION,
          quantity,
          previousStock,
          newStock,
          order: orderObjectId,
          performedBy: performedBy
            ? new mongoose.Types.ObjectId(performedBy)
            : undefined,
          reason,
          note,
        },
      ],
      { session },
    );

    return {
      variantId: variantObjectId,
      quantity,
      previousStock,
      newStock,
    };
  }

  async restock({
    variantId,
    quantity,
    performedBy,
    session,
    reason = 'Inventory restock',
    note,
  }: RestockInput) {
    if (quantity <= 0) {
      throw new Error('Restock quantity must be greater than 0');
    }

    const variantObjectId = new mongoose.Types.ObjectId(variantId);

    const variant = await ProductVariant.findByIdAndUpdate(
      variantObjectId,
      {
        $inc: {
          stockQuantity: quantity,
        },
      },
      {
        returnDocument: 'before',
        session,
      },
    );

    if (!variant) {
      throw new Error('PRODUCT_VARIANT_NOT_FOUND');
    }

    const previousStock = variant.stockQuantity;
    const newStock = previousStock + quantity;

    await InventoryTransaction.create(
      [
        {
          variant: variantObjectId,
          type: InventoryTransactionType.RESTOCK,
          quantity,
          previousStock,
          newStock,
          performedBy: performedBy
            ? new mongoose.Types.ObjectId(performedBy)
            : undefined,
          reason,
          note,
        },
      ],
      { session },
    );

    return {
      variantId: variantObjectId,
      quantity,
      previousStock,
      newStock,
    };
  }

  async adjust({
    variantId,
    quantity,
    performedBy,
    session,
    reason,
    note,
  }: AdjustInput) {
    if (!Number.isInteger(quantity) || quantity === 0) {
      throw new Error(
        'Adjustment quantity must be a non-zero integer',
      );
    }

    const variantObjectId = new mongoose.Types.ObjectId(variantId);

    const variant = await ProductVariant.findById(variantObjectId).session(
      session ?? null,
    );

    if (!variant) {
      throw new Error('PRODUCT_VARIANT_NOT_FOUND');
    }

    const previousStock = variant.stockQuantity;
    const newStock = previousStock + quantity;

    if (newStock < 0) {
      throw new Error('INSUFFICIENT_STOCK');
    }

    variant.stockQuantity = newStock;

    await variant.save({
      session,
    });

    await InventoryTransaction.create(
      [
        {
          variant: variantObjectId,
          type: InventoryTransactionType.ADJUSTMENT,
          quantity: Math.abs(quantity),
          previousStock,
          newStock,
          performedBy: performedBy
            ? new mongoose.Types.ObjectId(performedBy)
            : undefined,
          reason,
          note,
        },
      ],
      { session },
    );

    return {
      variantId: variantObjectId,
      quantity,
      previousStock,
      newStock,
    };
  }
}

export default new InventoryService();

