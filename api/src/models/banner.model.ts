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
 *
 * Defines where a banner can appear on the storefront.
 *
 * homepage_hero
 *   Main promotional banner on the homepage.
 *
 * homepage_secondary
 *   Secondary promotional areas on the homepage.
 *
 * shop
 *   Banner displayed on the main shop/product listing page.
 *
 * category
 *   Category-specific promotional banner.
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
 *
 * Determines where the banner CTA should navigate.
 *
 * product
 *   → Product detail page
 *
 * category
 *   → Category page
 *
 * brand
 *   → Brand page
 *
 * custom
 *   → Custom internal/external URL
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
     *
     * Desktop image is required.
     *
     * Mobile image is optional.
     *
     * If mobileImage is not provided, the frontend falls back
     * to desktopImage.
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
     *
     * Only one of these should be used depending on linkType.
     *
     * product → product
     * category → category
     * brand → brand
     * custom → customUrl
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
     *
     * Lower number = higher priority.
     *
     * Example:
     *
     * 1 → First banner
     * 2 → Second banner
     * 3 → Third banner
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
     *
     * Optional campaign scheduling.
     *
     * If dates are not provided, banner availability depends
     * only on isActive.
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

/*
 * Main storefront banner query.
 *
 * Example:
 * Find active homepage hero banners ordered by priority.
 */

bannerSchema.index({
  placement: 1,
  isActive: 1,
  sortOrder: 1,
});

/*
 * Scheduling queries.
 */

bannerSchema.index({
  startAt: 1,
  endAt: 1,
});

/*
 * Media deletion / reference lookup.
 */

bannerSchema.index({
  'desktopImage.mediaId': 1,
});

bannerSchema.index({
  'mobileImage.mediaId': 1,
});

/*
 * Category-specific banner lookup.
 */

bannerSchema.index({
  placement: 1,
  category: 1,
  isActive: 1,
  sortOrder: 1,
});
/*
 * Brand-specific banner lookup.
 */

bannerSchema.index({
  placement: 1,
  brand: 1,
  isActive: 1,
  sortOrder: 1,
});
/*
 * ============================================================
 * MODEL
 * ============================================================
 */

export const Banner = model('Banner', bannerSchema);

export default Banner;
