
import { Schema, model, Types } from 'mongoose';

/*
 * ============================================================
 * BANNER IMAGE SCHEMA
 * ============================================================
 *
 * Each banner image is linked to the Media Library through
 * mediaId.
 *
 * We also store a snapshot of:
 * - URL
 * - public ID
 * - alt text
 *
 * This allows the banner to render without requiring a Media
 * query every time.
 *
 * The same structure is used across Product, Category, Brand,
 * and Review media references.
 * ============================================================
 */

const bannerImageSchema = new Schema(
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
 * BANNER PLACEMENTS
 * ============================================================
 */

export const BANNER_PLACEMENTS = [
  'homepage_hero',
  'homepage_secondary',
  'shop',
  'category',
  'brand',
] as const;

export type BannerPlacement = (typeof BANNER_PLACEMENTS)[number];

/*
 * ============================================================
 * BANNER LINK TYPES
 * ============================================================
 */

export const BANNER_LINK_TYPES = [
  'product',
  'products',
  'category',
  'categories',
  'brand',
  'brands',
  'custom',
  'bundle',
  'bundles',
] as const;

export type BannerLinkType =
  (typeof BANNER_LINK_TYPES)[number];

/*
 * ============================================================
 * BANNER SCHEMA
 * ============================================================
 */

const bannerSchema = new Schema(
  {
    /*
     * ========================================================
     * CONTENT
     * ========================================================
     */

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    /*
     * SEO / COLLECTION SLUG
     * ========================================================
     *
     * Used as the stable URL identifier for banner-driven
     * collection pages.
     *
     * Example:
     *
     * "Eid Sale"
     *    ↓
     * "eid-sale"
     *
     * Slug generation and validation will be handled separately.
     */

    slug: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 180,
      unique: true,
      sparse: true,
    },

    subtitle: {
      type: String,
      trim: true,
      maxlength: 250,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    /*
     * ========================================================
     * RESPONSIVE IMAGES
     * ========================================================
     */

    desktopImage: {
      type: bannerImageSchema,
      required: true,
    },

    mobileImage: {
      type: bannerImageSchema,
      default: null,
    },

    /*
     * ========================================================
     * CTA
     * ========================================================
     */

    buttonText: {
      type: String,
      trim: true,
      maxlength: 50,
    },

    linkType: {
      type: String,
      enum: BANNER_LINK_TYPES,
    },

    /*
     * Target references.
     */

    product: {
      type: Types.ObjectId,
      ref: 'Product',
    },

    products: [
      {
        type: Types.ObjectId,
        ref: 'Product',
      },
    ],

    category: {
      type: Types.ObjectId,
      ref: 'Category',
    },

    categories: [
      {
        type: Types.ObjectId,
        ref: 'Category',
      },
    ],

    bundle: {
      type: Types.ObjectId,
      ref: 'Bundle',
    },

    bundles: [
      {
        type: Types.ObjectId,
        ref: 'Bundle',
      },
    ],

    brand: {
      type: Types.ObjectId,
      ref: 'Brand',
    },

    brands: [
      {
        type: Types.ObjectId,
        ref: 'Brand',
      },
    ],

    customUrl: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    /*
     * ========================================================
     * PLACEMENT
     * ========================================================
     */

    placement: {
      type: String,
      enum: BANNER_PLACEMENTS,
      required: true,
      default: 'homepage_hero',
    },

    /*
     * ========================================================
     * DISPLAY ORDER
     * ========================================================
     */

    sortOrder: {
      type: Number,
      default: 0,
      min: 0,
    },

    /*
     * ========================================================
     * STATUS
     * ========================================================
     */

    isActive: {
      type: Boolean,
      default: true,
    },

    /*
     * ========================================================
     * SCHEDULING
     * ========================================================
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

bannerSchema.index({
  placement: 1,
  isActive: 1,
  sortOrder: 1,
});

bannerSchema.index({
  startAt: 1,
  endAt: 1,
});

bannerSchema.index({
  'desktopImage.mediaId': 1,
});

bannerSchema.index({
  'mobileImage.mediaId': 1,
});

bannerSchema.index({
  placement: 1,
  category: 1,
  isActive: 1,
  sortOrder: 1,
});

bannerSchema.index({
  placement: 1,
  brand: 1,
  isActive: 1,
  sortOrder: 1,
});

/*
 * Slug lookup.
 *
 * Used by the customer collection route.
 */

bannerSchema.index({
  slug: 1,
});

/*
 * ============================================================
 * MODEL
 * ============================================================
 */

export const Banner = model('Banner', bannerSchema);

export default Banner;
