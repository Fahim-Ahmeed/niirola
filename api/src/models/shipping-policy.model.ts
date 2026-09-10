import { model, Schema, Types } from 'mongoose';

const shippingPolicySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      default: 'Default Shipping Policy',
    },

    isActive: {
      type: Boolean,
      required: true,
      default: true,
    },

    freeDelivery: {
      enabled: {
        type: Boolean,
        required: true,
        default: false,
      },

      thresholdAmount: {
        type: Number,
        min: 0,
        default: 0,
      },

      thresholdBasedOn: {
        type: String,
        enum: ['SUBTOTAL', 'DISCOUNTED_SUBTOTAL'],
        default: 'DISCOUNTED_SUBTOTAL',
      },
    },

    updatedBy: {
      type: Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  },
);

shippingPolicySchema.index({
  isActive: 1,
});

export const ShippingPolicy = model('ShippingPolicy', shippingPolicySchema);
