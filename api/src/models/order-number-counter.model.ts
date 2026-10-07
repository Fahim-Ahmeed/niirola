import { Schema, model } from 'mongoose';

const orderNumberCounterSchema = new Schema(
  {
    date: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },

    sequence: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

export const OrderNumberCounter = model(
  'OrderNumberCounter',
  orderNumberCounterSchema,
);