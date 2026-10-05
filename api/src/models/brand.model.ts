import { Schema, model, Types } from 'mongoose';

/*
 * ============================================================
 * BRAND LOGO SCHEMA
 * ============================================================
 *
 * The logo is linked to the Media Library through mediaId.
 *
 * We also keep a snapshot of:
 * - secure URL
 * - public ID
 * - alt text
 *
 * This prevents the Brand document from depending on a live
 * Media query every time the logo is displayed.
 * ============================================================
 */

const brandLogoSchema = new Schema(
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
  },
  {
    _id: false,
  },
);

/*
 * ============================================================
 * BRAND SCHEMA
 * ============================================================
 */

const brandSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    /*
     * SEO-friendly identifier.
     *
     * Example:
     * Maybelline New York
     * ->
     * maybelline-new-york
     */

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    /*
     * Brand logo from Media Library.
     */

    logo: {
      type: brandLogoSchema,
      default: null,
    },

    /*
     * Soft delete / activation status.
     *
     * false = inactive
     * true  = active
     */

    isActive: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
  type: Number,
  min: 0,
  default: 0,
  index: true,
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

/*
 * Admin filtering.
 */

brandSchema.index({
  isActive: 1,
});

/*
 * Admin search / sorting.
 *
 * slug already has a unique index because of unique: true.
 */

brandSchema.index({
  name: 1,
});

/*
 * Common customer-facing query.
 */

brandSchema.index({
  isActive: 1,
  name: 1,
});
brandSchema.index({
  'logo.mediaId': 1,
});
brandSchema.index({ isActive: 1, sortOrder: 1 });
export const Brand = model('Brand', brandSchema);
