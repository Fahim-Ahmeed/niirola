import { Schema, model, Types } from 'mongoose';

const variantImageSchema = new Schema(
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

const productVariantSchema = new Schema(
  {
    /*
     * ============================================================
     * RELATION
     * ============================================================
     */

    product: {
      type: Types.ObjectId,
      ref: 'Product',
      required: true,
    },

    /*
     * ============================================================
     * INVENTORY IDENTIFICATION
     * ============================================================
     */

    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: 100,
    },

    /*
     * ============================================================
     * PRICING
     * ============================================================
     *
     * price         = regular / old price
     * discountPrice = current / selling price
     * buyingPrice   = admin-only purchase cost
     */

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    discountPrice: {
      type: Number,
      min: 0,
    },

    buyingPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    /*
     * ============================================================
     * INVENTORY
     * ============================================================
     */

    stockQuantity: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    lowStockThreshold: {
      type: Number,
      required: true,
      min: 0,
      default: 5,
    },

    /*
     * ============================================================
     * UNIT
     * ============================================================
     *
     * Examples:
     * pcs
     * ml
     * g
     * oz
     */

    unitName: {
      type: String,
      trim: true,
      maxlength: 30,
    },

    /*
     * ============================================================
     * VARIANT ATTRIBUTES
     * ============================================================
     *
     * Examples:
     *
     * shade -> Soft Nude
     * size  -> 30ml
     * color -> Rose
     */

    attributes: {
      type: Map,
      of: String,
      default: {},
    },
    /*
     * ============================================================
     * SHIPPING
     * ============================================================
     *
     * Shipping weight is stored internally in grams.
     */

    weight: {
      type: Number,
      required: true,
      min: 1,
    },
    /*
     * ============================================================
     * VARIANT MEDIA
     * ============================================================
     */

    images: {
      type: [variantImageSchema],
      default: [],
    },

    /*
     * ============================================================
     * STATUS
     * ============================================================
     */

    isActive: {
      type: Boolean,
      default: true,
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

productVariantSchema.index({ product: 1 });
productVariantSchema.index({ product: 1, isActive: 1 });
productVariantSchema.index({ price: 1 });
productVariantSchema.index({ stockQuantity: 1 });
productVariantSchema.index({ isActive: 1, stockQuantity: 1 });
productVariantSchema.index({
  'images.mediaId': 1,
});
export const ProductVariant = model('ProductVariant', productVariantSchema);
