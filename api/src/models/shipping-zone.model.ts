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
      enum: ['INSIDE_DHAKA', 'DHAKA_SUBURBAN', 'OUTSIDE_DHAKA'],
      required: true,
      unique: true,
    },

    /*
     * ----------------------------------------------------------
     * Customer-facing shipping charge
     * ----------------------------------------------------------
     *
     * This is the amount Niirola charges the customer.
     *
     * It is NOT the courier's actual delivery cost.
     *
     * Courier cost is resolved separately through the
     * configured shipping provider/rate system.
     */
    deliveryCharge: {
      type: Number,
      required: true,
      min: 0,
    },

    /*
     * ----------------------------------------------------------
     * Customer-facing estimated delivery window
     * ----------------------------------------------------------
     *
     * Example:
     *
     * {
     *   minDays: 1,
     *   maxDays: 2
     * }
     *
     * Customer will see:
     *
     * "1–2 days"
     */
    estimatedDelivery: {
      minDays: {
        type: Number,
        required: true,
        min: 1,
      },

      maxDays: {
        type: Number,
        required: true,
        min: 1,
      },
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

/*
 * ------------------------------------------------------------
 * Estimated delivery validation
 * ------------------------------------------------------------
 *
 * maxDays must never be smaller than minDays.
 * ------------------------------------------------------------
 */

shippingZoneSchema.pre('validate', function () {
  if (this.estimatedDelivery && this.estimatedDelivery.maxDays < this.estimatedDelivery.minDays) {
    this.invalidate(
      'estimatedDelivery.maxDays',
      'Maximum delivery days cannot be less than minimum delivery days.',
    );
  }
});

/*
 * ------------------------------------------------------------
 * Active shipping zone lookup
 * ------------------------------------------------------------
 */

shippingZoneSchema.index({
  type: 1,
  isActive: 1,
});

export const ShippingZone = models.ShippingZone || model('ShippingZone', shippingZoneSchema);
