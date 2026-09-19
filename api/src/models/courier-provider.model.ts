import { model, models, Schema, Types } from 'mongoose';

const courierProviderSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    code: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      maxlength: 50,
      unique: true,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    logo: {
      mediaId: {
        type: Types.ObjectId,
        ref: 'Media',
      },
      url: {
        type: String,
        trim: true,
      },
      publicId: {
        type: String,
        trim: true,
      },
    },

    supportsCOD: {
      type: Boolean,
      default: true,
    },

    supportsTracking: {
      type: Boolean,
      default: true,
    },

    supportsWebhook: {
      type: Boolean,
      default: false,
    },

    /**
     * Lower number = higher priority.
     *
     * Used by the courier selection engine after
     * operational shipping cost comparison.
     */
    priority: {
      type: Number,
      min: 0,
      default: 0,
    },

    /**
     * Controls whether this courier is available
     * for automatic shipment assignment.
     *
     * This is intentionally separate from `isActive`.
     *
     * isActive:
     *   General operational availability.
     *
     * autoAssignmentEnabled:
     *   Eligibility for the AUTO shipment assignment mode.
     *
     * New providers default to false so that a newly
     * configured courier cannot unexpectedly receive
     * production orders automatically.
     */
    autoAssignmentEnabled: {
      type: Boolean,
      default: false,
      index: true,
    },

    /**
     * General provider availability.
     *
     * Inactive providers are excluded from both
     * manual and automatic courier selection.
     */
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    apiConfig: {
      baseUrl: {
        type: String,
        trim: true,
      },

      apiKey: {
        type: String,
        select: false,
      },

      apiSecret: {
        type: String,
        select: false,
      },

      username: {
        type: String,
        select: false,
      },

      password: {
        type: String,
        select: false,
      },

      clientId: {
        type: String,
        select: false,
      },

      clientSecret: {
        type: String,
        select: false,
      },

      accessToken: {
        type: String,
        select: false,
      },

      storeId: {
        type: String,
        select: false,
      },

      environment: {
        type: String,
        enum: ['sandbox', 'production'],
        default: 'sandbox',
      },
    },

    settings: {
      type: Map,
      of: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  },
);

/**
 * Used by courier discovery and selection.
 *
 * The selection service will additionally filter
 * `autoAssignmentEnabled` when running in AUTO mode.
 */
courierProviderSchema.index({
  isActive: 1,
  priority: 1,
});

/**
 * Helps AUTO courier discovery.
 */
courierProviderSchema.index({
  isActive: 1,
  autoAssignmentEnabled: 1,
  priority: 1,
});

courierProviderSchema.index({
  name: 1,
});

export const CourierProvider =
  models.CourierProvider || model('CourierProvider', courierProviderSchema);
