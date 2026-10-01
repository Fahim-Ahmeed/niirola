import { Schema, Types, model } from 'mongoose';

/*
 * ============================================================
 * PRODUCT CARD STYLE
 * ============================================================
 */

const productCardStyleSchema = new Schema(
  {
    cardBackgroundColor: {
      type: String,
      trim: true,
    },

    cardBorderColor: {
      type: String,
      trim: true,
    },

    titleColor: {
      type: String,
      trim: true,
    },

    descriptionColor: {
      type: String,
      trim: true,
    },

    priceColor: {
      type: String,
      trim: true,
    },

    discountPriceColor: {
      type: String,
      trim: true,
    },

    badgeBackgroundColor: {
      type: String,
      trim: true,
    },

    badgeTextColor: {
      type: String,
      trim: true,
    },

    buttonBackgroundColor: {
      type: String,
      trim: true,
    },

    buttonTextColor: {
      type: String,
      trim: true,
    },
  },
  {
    _id: false,
  },
);

/*
 * ============================================================
 * PRODUCT DETAILS STYLE
 * ============================================================
 */

const productDetailsStyleSchema = new Schema(
  {
    backgroundColor: {
      type: String,
      trim: true,
    },

    titleColor: {
      type: String,
      trim: true,
    },

    descriptionColor: {
      type: String,
      trim: true,
    },

    priceColor: {
      type: String,
      trim: true,
    },

    discountPriceColor: {
      type: String,
      trim: true,
    },

    buttonBackgroundColor: {
      type: String,
      trim: true,
    },

    buttonTextColor: {
      type: String,
      trim: true,
    },
  },
  {
    _id: false,
  },
);

/*
 * ============================================================
 * BANNER STYLE
 * ============================================================
 */

const bannerStyleSchema = new Schema(
  {
    overlayColor: {
      type: String,
      trim: true,
    },

    overlayOpacity: {
      type: Number,
      min: 0,
      max: 1,
    },

    headingColor: {
      type: String,
      trim: true,
    },

    descriptionColor: {
      type: String,
      trim: true,
    },

    buttonBackgroundColor: {
      type: String,
      trim: true,
    },

    buttonTextColor: {
      type: String,
      trim: true,
    },

    buttonBorderColor: {
      type: String,
      trim: true,
    },
  },
  {
    _id: false,
  },
);

/*
 * ============================================================
 * BUNDLE STYLE
 * ============================================================
 */

const bundleStyleSchema = new Schema(
  {
    cardBackgroundColor: {
      type: String,
      trim: true,
    },

    cardBorderColor: {
      type: String,
      trim: true,
    },

    titleColor: {
      type: String,
      trim: true,
    },

    descriptionColor: {
      type: String,
      trim: true,
    },

    priceColor: {
      type: String,
      trim: true,
    },

    discountPriceColor: {
      type: String,
      trim: true,
    },

    buttonBackgroundColor: {
      type: String,
      trim: true,
    },

    buttonTextColor: {
      type: String,
      trim: true,
    },
  },
  {
    _id: false,
  },
);

/*
 * ============================================================
 * BRAND STYLE
 * ============================================================
 *
 * Brand storefront representation:
 *
 * - Logo
 * - Name
 * - Description
 *
 * Brand does not use an image overlay.
 * ============================================================
 */

const brandStyleSchema = new Schema(
  {
    cardBackgroundColor: {
      type: String,
      trim: true,
    },

    cardBorderColor: {
      type: String,
      trim: true,
    },

    titleColor: {
      type: String,
      trim: true,
    },

    descriptionColor: {
      type: String,
      trim: true,
    },

    logoBackgroundColor: {
      type: String,
      trim: true,
    },
  },
  {
    _id: false,
  },
);

/*
 * ============================================================
 * CATEGORY STYLE
 * ============================================================
 */

const categoryStyleSchema = new Schema(
  {
    cardBackgroundColor: {
      type: String,
      trim: true,
    },

    cardBorderColor: {
      type: String,
      trim: true,
    },

    titleColor: {
      type: String,
      trim: true,
    },

    descriptionColor: {
      type: String,
      trim: true,
    },

    overlayColor: {
      type: String,
      trim: true,
    },

    overlayOpacity: {
      type: Number,
      min: 0,
      max: 1,
    },
  },
  {
    _id: false,
  },
);

/*
 * ============================================================
 * STOREFRONT APPEARANCE OVERRIDE
 * ============================================================
 */

const storefrontAppearanceOverrideSchema = new Schema(
  {
    /*
     * --------------------------------------------------------
     * TARGET
     * --------------------------------------------------------
     */

    targetType: {
      type: String,
      enum: [
        'product',
        'banner',
        'bundle',
        'category',
        'brand',
      ],
      required: true,
    },

    targetId: {
      type: Types.ObjectId,
      required: true,
    },

    /*
     * --------------------------------------------------------
     * STYLES
     * --------------------------------------------------------
     */

    styles: {
      /*
       * Product-specific styling
       */

      product: {
        card: {
          type: productCardStyleSchema,
          default: undefined,
        },

        details: {
          type: productDetailsStyleSchema,
          default: undefined,
        },
      },

      /*
       * Banner-specific styling
       */

      banner: {
        type: bannerStyleSchema,
        default: undefined,
      },

      /*
       * Bundle-specific styling
       */

      bundle: {
        type: bundleStyleSchema,
        default: undefined,
      },

      /*
       * Category-specific styling
       */

      category: {
        type: categoryStyleSchema,
        default: undefined,
      },

      /*
       * Brand-specific styling
       */

      brand: {
        type: brandStyleSchema,
        default: undefined,
      },
    },

    /*
     * --------------------------------------------------------
     * ACTIVE
     * --------------------------------------------------------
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
 * UNIQUE TARGET
 * ============================================================
 *
 * One override document per entity.
 *
 * Example:
 *
 * product + 123 -> one document
 * banner  + 456 -> one document
 * brand   + 789 -> one document
 *
 * Same entity cannot have multiple override documents.
 */

storefrontAppearanceOverrideSchema.index(
  {
    targetType: 1,
    targetId: 1,
  },
  {
    unique: true,
  },
);

/*
 * ============================================================
 * MODEL
 * ============================================================
 */

export const StorefrontAppearanceOverride = model(
  'StorefrontAppearanceOverride',
  storefrontAppearanceOverrideSchema,
);

export default StorefrontAppearanceOverride;