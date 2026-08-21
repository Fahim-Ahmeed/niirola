import { Schema, model, Types } from 'mongoose';

const paymentSchema = new Schema(
  {
    order: {
      type: Types.ObjectId,
      ref: 'Order',
      required: true,
      unique: true,
    },

    user: {
      type: Types.ObjectId,
      ref: 'User',
      required: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    currency: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      default: 'BDT',
    },

    gateway: {
      type: String,
      required: true,
      enum: ['sslcommerz', 'stripe'],
    },

    status: {
      type: String,
      required: true,
      enum: ['pending', 'paid', 'failed', 'cancelled', 'refunded'],
      default: 'pending',
    },

    transactionId: {
      type: String,
      trim: true,
    },

    gatewayTransactionId: {
      type: String,
      trim: true,
    },

    initiatedAt: {
      type: Date,
      default: Date.now,
    },

    paidAt: {
      type: Date,
    },

    gatewayResponse: {
      type: Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  },
);

paymentSchema.index({ user: 1 });
paymentSchema.index({ transactionId: 1 });
paymentSchema.index({ gatewayTransactionId: 1 });

export const Payment = model('Payment', paymentSchema);
