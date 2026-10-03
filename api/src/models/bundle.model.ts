import { model, Schema, Types } from 'mongoose';

/*
 * ============================================================
 * BUNDLE IMAGE
 * ============================================================
 */

const bundleImageSchema = new Schema(
  {
    mediaId: {
      type: Types.ObjectId,
      ref: 'Media',
      required: true,
    },

    url: {
      type: String,
      required: true,
      trim: true,
    },

    publicId: {
      type: String,
      required: true,
      trim: true,
    },

    alt: {
      type: String,
      trim: true,
      maxlength: 200,
    },

    isPrimary: {
      type: Boolean,
      default: false,
    },

    sortOrder: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  {
    _id: false,
  },
);

/*
 * ============================================================
 * BUNDLE ITEM
 * ============================================================
 */

const bundleItemSchema = new Schema(
  {
    productVariant: {
      type: Types.ObjectId,
      ref: 'ProductVariant',
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  {
    _id: false,
  },
);

/*
 * ============================================================
 * BUNDLE
 * ============================================================
 */

const bundleSchema = new Schema(
  {
    /*
     * --------------------------------------------------------
     * BASIC INFORMATION
     * --------------------------------------------------------
     */

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 180,
      unique: true,
    },

    sku: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      maxlength: 100,
      unique: true,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 10000,
    },

    /*
     * --------------------------------------------------------
     * IMAGES
     * --------------------------------------------------------
     */

    images: {
      type: [bundleImageSchema],
      default: [],
    },

    /*
     * --------------------------------------------------------
     * COMPONENTS
     * --------------------------------------------------------
     *
     * Bundle references ProductVariants directly.
     *
     * Bundle does NOT have its own stock quantity.
     */

    items: {
      type: [bundleItemSchema],
      required: true,

      validate: {
        validator: (items: unknown[]): boolean => items.length >= 1,

        message: 'Bundle must contain at least one item',
      },
    },

    /*
     * --------------------------------------------------------
     * PRICING
     * --------------------------------------------------------
     *
     * regularPrice:
     * Calculated by Bundle Service from ProductVariant.price.
     *
     * sellingPrice:
     * Set by admin.
     *
     * sellingPrice <= regularPrice is validated in:
     *
     * 1. Zod validator
     * 2. Bundle Service
     *
     * We intentionally do not use a Mongoose validator that
     * depends on `this.regularPrice`, because that causes
     * TypeScript inference issues and is unnecessary.
     */

    regularPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    sellingPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    /*
     * --------------------------------------------------------
     * STATUS
     * --------------------------------------------------------
     */

    status: {
      type: String,
      enum: ['active', 'inactive', 'draft'],
      default: 'draft',
      required: true,
    },

    /*
     * --------------------------------------------------------
     * SCHEDULE
     * --------------------------------------------------------
     */

    startAt: {
      type: Date,
    },

    endAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

/*
 * ============================================================
 * INDEXES
 * ============================================================
 */

bundleSchema.index({
  status: 1,
});

bundleSchema.index({
  'items.productVariant': 1,
});

bundleSchema.index({
  status: 1,
  startAt: 1,
  endAt: 1,
});

bundleSchema.index({
  'images.mediaId': 1,
});

/*
 * ============================================================
 * MODEL
 * ============================================================
 */

export const Bundle = model('Bundle', bundleSchema);
