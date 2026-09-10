import { model, models, Schema } from 'mongoose';

const shippingZoneSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    type: {
      type: String,
      enum: ['INSIDE_DHAKA', 'OUTSIDE_DHAKA'],
      required: true,
      unique: true,
    },

    division: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    district: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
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
      type: Number,
      required: true,
      min: 1,
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

shippingZoneSchema.index({
  type: 1,
  isActive: 1,
});

shippingZoneSchema.index({
  division: 1,
  district: 1,
  isActive: 1,
});

export const ShippingZone = models.ShippingZone || model('ShippingZone', shippingZoneSchema);
