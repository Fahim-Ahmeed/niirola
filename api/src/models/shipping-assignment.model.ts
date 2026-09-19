import { model, models, Schema } from 'mongoose';

export const SHIPPING_ASSIGNMENT_MODES = ['AUTO', 'MANUAL'] as const;

export type ShippingAssignmentMode = (typeof SHIPPING_ASSIGNMENT_MODES)[number];

const shippingAssignmentSchema = new Schema(
  {
    mode: {
      type: String,
      enum: SHIPPING_ASSIGNMENT_MODES,
      required: true,
      default: 'MANUAL',
    },
  },
  {
    timestamps: true,
  },
);

export const ShippingAssignment =
  models.ShippingAssignment || model('ShippingAssignment', shippingAssignmentSchema);
