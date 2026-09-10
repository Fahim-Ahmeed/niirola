import { model, Schema, Types } from 'mongoose';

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

    /**
     * Courier capabilities
     */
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
     * Provider priority
     *
     * Lower number = higher priority.
     */
    priority: {
      type: Number,
      min: 0,
      default: 0,
    },

    /**
     * Provider activation status
     */
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    /**
     * API configuration
     *
     * Sensitive credentials are excluded
     * from normal queries.
     */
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

    /**
     * Provider-specific configuration.
     *
     * Useful when different courier APIs need
     * different settings without changing the
     * core schema.
     */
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
 * Indexes
 */
courierProviderSchema.index({
  isActive: 1,
  priority: 1,
});

courierProviderSchema.index({
  name: 1,
});

export const CourierProvider = model('CourierProvider', courierProviderSchema);
