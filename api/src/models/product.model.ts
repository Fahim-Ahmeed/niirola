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
      min: 0,
      default: 0,
    },
  },
  { _id: false },
);

const productSchema = new Schema(
  {
    name: {
      type: String,
      trim: true,
      maxlength: 150,
    },

    slug: {
      type: String,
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
      trim: true,
    },

    brand: {
      type: Types.ObjectId,
      ref: 'Brand',
    },

    category: {
      type: Types.ObjectId,
      ref: 'Category',
    },

    status: {
      type: String,
      enum: ['active', 'inactive', 'draft'],
      default: 'active',
      required: true,
    },
    /**
     * Variant IDs that were active when the product
     * was deactivated.
     *
     * Used to restore the same variant active/inactive
     * state when the product is reactivated.
     */
    deactivatedActiveVariantIds: {
      type: [Schema.Types.ObjectId],
      ref: 'ProductVariant',
      default: [],
    },

    condition: {
      type: String,
      enum: ['new', 'box_packed'],
      default: 'new',
    },

    videoUrl: {
      type: String,
      trim: true,
    },

    images: {
      type: [productImageSchema],
      default: [],
    },

    attributes: {
      type: Map,
      of: String,
      default: {},
    },

    initialSoldCount: {
      type: Number,
      min: 0,
      default: 0,
    },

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

/**
 * Product indexes
 */
productSchema.index({ brand: 1 });
productSchema.index({ category: 1 });
productSchema.index({ status: 1 });
productSchema.index({
  'images.mediaId': 1,
});
productSchema.index({
  status: 1,
  category: 1,
});

productSchema.index({
  status: 1,
  brand: 1,
});

/**
 * Slug must be unique only when a real slug exists.
 *
 * Draft products are allowed to have:
 * - no slug
 * - undefined slug
 * - empty slug is prevented at validation layer
 *
 * Active/inactive products with a slug must be unique.
 */
productSchema.index(
  { slug: 1 },
  {
    unique: true,
    partialFilterExpression: {
      slug: {
        $exists: true,
        $type: 'string',
      },
    },
  },
);

export const Product = model('Product', productSchema);
