import { Schema, model, Types } from 'mongoose';

const productImageSchema = new Schema(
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
      default: 0,
      min: 0,
    },
  },
  {
    _id: false,
  },
);

const productSchema = new Schema(
  {
    /*
     * ============================================================
     * BASIC INFORMATION
     * ============================================================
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
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 180,
    },

    shortDescription: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    brand: {
      type: Types.ObjectId,
      ref: 'Brand',
      required: true,
    },

    category: {
      type: Types.ObjectId,
      ref: 'Category',
      required: true,
    },

    /*
     * ============================================================
     * PRODUCT STATUS
     * ============================================================
     *
     * active   -> visible to customers
     * inactive -> hidden but still exists
     * draft    -> not ready for publishing
     */

    status: {
      type: String,
      enum: ['active', 'inactive', 'draft'],
      default: 'active',
      required: true,
    },

    /*
     * ============================================================
     * PRODUCT CONDITION
     * ============================================================
     */

    condition: {
      type: String,
      enum: ['new', 'box_packed'],
      default: 'new',
    },

    /*
     * ============================================================
     * PRODUCT VIDEO
     * ============================================================
     */

    videoUrl: {
      type: String,
      trim: true,
    },

    /*
     * ============================================================
     * MEDIA
     * ============================================================
     */

    images: {
      type: [productImageSchema],
      default: [],
    },

    /*
     * ============================================================
     * PRODUCT ATTRIBUTES
     * ============================================================
     *
     * Examples:
     *
     * Skin Type       -> Dry, Oily, Combination
     * Ingredients     -> Vitamin C, Niacinamide
     * Country         -> Korea
     * Expiry          -> 2028
     */

    attributes: {
      type: Map,
      of: String,
      default: {},
    },

    /*
     * ============================================================
     * SALES / SOCIAL PROOF
     * ============================================================
     */

    initialSoldCount: {
      type: Number,
      min: 0,
      default: 0,
    },

    /*
     * ============================================================
     * RATING
     * ============================================================
     *
     * Updated by Review module.
     */

    rating: {
      average: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
      },

      count: {
        type: Number,
        default: 0,
        min: 0,
      },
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

productSchema.index({ brand: 1 });
productSchema.index({ category: 1 });
productSchema.index({ status: 1 });
productSchema.index({ status: 1, category: 1 });
productSchema.index({ status: 1, brand: 1 });

export const Product = model('Product', productSchema);
