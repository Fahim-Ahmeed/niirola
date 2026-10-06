import mongoose, { Document, Schema, Types } from 'mongoose';

export enum InventoryTransactionType {
  RESTOCK = 'RESTOCK',
  ORDER_DEDUCTION = 'ORDER_DEDUCTION',
  ORDER_CANCELLATION = 'ORDER_CANCELLATION',
  ADJUSTMENT = 'ADJUSTMENT',
}

export interface IInventoryTransaction extends Document {
  variant: Types.ObjectId;
  type: InventoryTransactionType;

  quantity: number;

  previousStock: number;
  newStock: number;

  reason?: string;
  note?: string;

  performedBy?: Types.ObjectId;
  order?: Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
}

const inventoryTransactionSchema =
  new Schema<IInventoryTransaction>(
    {
      variant: {
        type: Schema.Types.ObjectId,
        ref: 'ProductVariant',
        required: true,
        index: true,
      },

      type: {
        type: String,
        enum: Object.values(InventoryTransactionType),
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
    }
  );

inventoryTransactionSchema.index({
  variant: 1,
  createdAt: -1,
});

inventoryTransactionSchema.index({
  type: 1,
  createdAt: -1,
});

export const InventoryTransaction =
  mongoose.model<IInventoryTransaction>(
    'InventoryTransaction',
    inventoryTransactionSchema
  );