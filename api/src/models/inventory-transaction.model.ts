import { Schema, model } from 'mongoose';

export const INVENTORY_TRANSACTION_TYPES = [
  'RESTOCK',
  'ADJUSTMENT',
  'ORDER_DEDUCTION',
  'ORDER_CANCELLATION',
  'REFUND',
] as const;

export type InventoryTransactionType = (typeof INVENTORY_TRANSACTION_TYPES)[number];

const inventoryTransactionSchema = new Schema(
  {
    variant: {
      type: Schema.Types.ObjectId,
      ref: 'ProductVariant',
      required: true,
      index: true,
    },

    type: {
      type: String,
      enum: INVENTORY_TRANSACTION_TYPES,
      required: true,
      index: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    previousStock: {
      type: Number,
      required: true,
      min: 0,
    },

    newStock: {
      type: Number,
      required: true,
      min: 0,
    },

    reason: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    note: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    performedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },

    order: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

inventoryTransactionSchema.index({
  variant: 1,
  createdAt: -1,
});

inventoryTransactionSchema.index({
  type: 1,
  createdAt: -1,
});

export const InventoryTransaction = model('InventoryTransaction', inventoryTransactionSchema);
