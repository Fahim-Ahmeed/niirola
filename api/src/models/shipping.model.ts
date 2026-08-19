import { Schema, model, Document } from 'mongoose';

export interface IShippingZone extends Document {
  type: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA';
  division?: string;
  district?: string;
  areas: string[];
  deliveryCharge: number;
  estimatedDeliveryDays: string;
  isActive: boolean;
}

const shippingZoneSchema = new Schema<IShippingZone>(
  {
    type: {
      type: String,
      enum: ['INSIDE_DHAKA', 'OUTSIDE_DHAKA'],
      required: true,
      unique: true,
    },

    division: {
      type: String,
      trim: true,
    },

    district: {
      type: String,
      trim: true,
    },

    areas: {
      type: [String],
      default: [],
    },

    deliveryCharge: {
      type: Number,
      required: true,
      min: 0,
    },

    estimatedDeliveryDays: {
      type: String,
      required: true,
      trim: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

export const ShippingZone = model<IShippingZone>('ShippingZone', shippingZoneSchema);
