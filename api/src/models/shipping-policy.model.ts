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

    /* =========================================================
     * POLICY STATUS
     * =========================================================
     *
     * New policies are inactive by default.
     *
     * Only one policy can be active at a time. The service layer
     * handles activation/deactivation, while the unique partial
     * index below protects the database-level invariant.
     * ========================================================= */

    isActive: {
      type: Boolean,
      required: true,
      default: false,
    },

    /* =========================================================
     * FREE DELIVERY POLICY
     * ========================================================= */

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

    /* =========================================================
     * COD ADVANCE POLICY
     * =========================================================
     *
     * Controls whether an advance payment is required for
     * COD orders in specific shipping zones.
     *
     * This is completely independent of free delivery.
     *
     * Business rules:
     *
     * - disabled → no zone is required
     * - enabled → validator/service requires at least one zone
     * - percentage advance must be less than 100%
     * - fixed advance is validated against actual order total
     *   by calculateCodAdvance()
     * ========================================================= */

    codAdvance: {
      enabled: {
        type: Boolean,
        required: true,
        default: false,
      },

      shippingZones: {
        type: [String],
        enum: ['INSIDE_DHAKA', 'OUTSIDE_DHAKA', 'DHAKA_SUBURBAN'],
        default: [],
      },

      type: {
        type: String,
        enum: ['FIXED', 'PERCENTAGE'],
        default: 'FIXED',
      },

      value: {
        type: Number,
        min: 0,
        default: 0,

        validate: {
          validator: function (value: number) {
            if (this.type === 'PERCENTAGE') {
              return value < 100;
            }

            return true;
          },

          message: 'COD advance percentage must be less than 100%',
        },
      },
    },

    /* =========================================================
     * AUDIT
     * ========================================================= */

    updatedBy: {
      type: Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  },
);

/* =========================================================
 * ACTIVE POLICY CONSTRAINT
 * =========================================================
 *
 * Database-level invariant:
 *
 *     Maximum 1 active ShippingPolicy
 *
 * Multiple inactive policies are allowed.
 *
 * Example:
 *
 *     Default Policy       → inactive
 *     Eid Campaign         → active
 *     Winter Campaign      → inactive
 *
 * The service layer must handle the transition when a policy
 * becomes active.
 * ========================================================= */

shippingPolicySchema.index(
  { isActive: 1 },
  {
    unique: true,
    partialFilterExpression: {
      isActive: true,
    },
  },
);

export const ShippingPolicy = model('ShippingPolicy', shippingPolicySchema);
