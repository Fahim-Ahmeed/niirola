import { Schema, model } from 'mongoose';

/*
 * ============================================================
 * NAVBAR ITEM
 * ============================================================
 */

const navbarItemSchema = new Schema(
  {
    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },

    href: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },

    isVisible: {
      type: Boolean,
      default: true,
    },

    sortOrder: {
      type: Number,
      default: 0,
      min: 0,
    },

    openInNewTab: {
      type: Boolean,
      default: false,
    },
  },
  { _id: true },
);

/*
 * ============================================================
 * FOOTER LINK
 * ============================================================
 */

const footerLinkSchema = new Schema(
  {
    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    href: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },

    isVisible: {
      type: Boolean,
      default: true,
    },

    sortOrder: {
      type: Number,
      default: 0,
      min: 0,
    },

    openInNewTab: {
      type: Boolean,
      default: false,
    },
  },
  { _id: true },
);

/*
 * ============================================================
 * FOOTER COLUMN
 * ============================================================
 */

const footerColumnSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    isVisible: {
      type: Boolean,
      default: true,
    },

    sortOrder: {
      type: Number,
      default: 0,
      min: 0,
    },

    links: {
      type: [footerLinkSchema],
      default: [],
    },
  },
  { _id: true },
);

/*
 * ============================================================
 * HOMEPAGE SECTION
 * ============================================================
 *
 * Section-level design configuration.
 *
 * Existing:
 * - key
 * - isVisible
 * - sortOrder
 *
 * New:
 * - content
 * - appearance
 * - typography
 *
 * All new fields are optional so existing documents remain valid.
 */

const homepageSectionSchema = new Schema(
  {
    key: {
      type: String,
      required: true,
      trim: true,
    },

    isVisible: {
      type: Boolean,
      default: true,
    },

    sortOrder: {
      type: Number,
      required: true,
      min: 0,
    },

    /*
     * --------------------------------------------------------
     * CONTENT
     * --------------------------------------------------------
     */

    content: {
      heading: {
        type: String,
        trim: true,
        maxlength: 150,
      },

      subHeading: {
        type: String,
        trim: true,
        maxlength: 200,
      },

      description: {
        type: String,
        trim: true,
        maxlength: 500,
      },
    },

    /*
     * --------------------------------------------------------
     * APPEARANCE
     * --------------------------------------------------------
     */

    appearance: {
      backgroundColor: {
        type: String,
        trim: true,
      },

      textColor: {
        type: String,
        trim: true,
      },

      headingColor: {
        type: String,
        trim: true,
      },

      borderColor: {
        type: String,
        trim: true,
      },

      borderWidth: {
        type: Number,
        min: 0,
        max: 10,
      },

      borderRadius: {
        type: Number,
        min: 0,
        max: 100,
      },
    },

    /*
     * --------------------------------------------------------
     * TYPOGRAPHY
     * --------------------------------------------------------
     */

    typography: {
      headingSize: {
        type: Number,
        min: 12,
        max: 100,
      },

      headingWeight: {
        type: Number,
        enum: [400, 500, 600, 700, 800, 900],
      },

      headingAlign: {
        type: String,
        enum: ['left', 'center', 'right'],
      },

      subHeadingSize: {
        type: Number,
        min: 10,
        max: 60,
      },

      subHeadingWeight: {
        type: Number,
        enum: [400, 500, 600, 700, 800],
      },

      bodySize: {
        type: Number,
        min: 10,
        max: 40,
      },

      bodyWeight: {
        type: Number,
        enum: [400, 500, 600, 700],
      },

      bodyAlign: {
        type: String,
        enum: ['left', 'center', 'right'],
      },

      lineHeight: {
        type: Number,
        min: 1,
        max: 3,
      },
    },
  },
  {
    _id: false,
  },
);

/*
 * ============================================================
 * PRODUCT COMPONENT DEFAULT
 * ============================================================
 */

const productComponentDefaultSchema = new Schema(
  {
    cardBackgroundColor: {
      type: String,
      trim: true,
      default: '#FFFFFF',
    },

    cardBorderColor: {
      type: String,
      trim: true,
      default: '#E5E7EB',
    },

    titleColor: {
      type: String,
      trim: true,
      default: '#222222',
    },

    descriptionColor: {
      type: String,
      trim: true,
      default: '#6B7280',
    },

    priceColor: {
      type: String,
      trim: true,
      default: '#1F5C45',
    },

    discountPriceColor: {
      type: String,
      trim: true,
      default: '#DC2626',
    },

    badgeBackgroundColor: {
      type: String,
      trim: true,
      default: '#DC2626',
    },

    badgeTextColor: {
      type: String,
      trim: true,
      default: '#FFFFFF',
    },

    buttonBackgroundColor: {
      type: String,
      trim: true,
      default: '#1F5C45',
    },

    buttonTextColor: {
      type: String,
      trim: true,
      default: '#FFFFFF',
    },
  },
  {
    _id: false,
  },
);

/*
 * ============================================================
 * BANNER COMPONENT DEFAULT
 * ============================================================
 */

const bannerComponentDefaultSchema = new Schema(
  {
    overlayColor: {
      type: String,
      trim: true,
      default: '#000000',
    },

    overlayOpacity: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.25,
    },

    headingColor: {
      type: String,
      trim: true,
      default: '#FFFFFF',
    },

    descriptionColor: {
      type: String,
      trim: true,
      default: '#FFFFFF',
    },

    buttonBackgroundColor: {
      type: String,
      trim: true,
      default: '#1F5C45',
    },

    buttonTextColor: {
      type: String,
      trim: true,
      default: '#FFFFFF',
    },

    buttonBorderColor: {
      type: String,
      trim: true,
      default: 'transparent',
    },
  },
  {
    _id: false,
  },
);

/*
 * ============================================================
 * BUNDLE COMPONENT DEFAULT
 * ============================================================
 */

const bundleComponentDefaultSchema = new Schema(
  {
    cardBackgroundColor: {
      type: String,
      trim: true,
      default: '#FFFFFF',
    },

    cardBorderColor: {
      type: String,
      trim: true,
      default: '#E5E7EB',
    },

    titleColor: {
      type: String,
      trim: true,
      default: '#222222',
    },

    descriptionColor: {
      type: String,
      trim: true,
      default: '#6B7280',
    },

    priceColor: {
      type: String,
      trim: true,
      default: '#1F5C45',
    },

    discountPriceColor: {
      type: String,
      trim: true,
      default: '#DC2626',
    },

    buttonBackgroundColor: {
      type: String,
      trim: true,
      default: '#1F5C45',
    },

    buttonTextColor: {
      type: String,
      trim: true,
      default: '#FFFFFF',
    },
  },
  {
    _id: false,
  },
);

/*
 * ============================================================
 * CATEGORY COMPONENT DEFAULT
 * ============================================================
 */

const categoryComponentDefaultSchema = new Schema(
  {
    cardBackgroundColor: {
      type: String,
      trim: true,
      default: '#E8F1EC',
    },

    cardBorderColor: {
      type: String,
      trim: true,
      default: '#E5E7EB',
    },

    titleColor: {
      type: String,
      trim: true,
      default: '#164536',
    },

    descriptionColor: {
      type: String,
      trim: true,
      default: '#4B5563',
    },

    overlayColor: {
      type: String,
      trim: true,
      default: '#000000',
    },

    overlayOpacity: {
      type: Number,
      min: 0,
      max: 1,
      default: 0,
    },
  },
  {
    _id: false,
  },
);
/*
 * ============================================================
 * WHATSAPP SETTINGS
 * ============================================================
 */

const whatsappSettingsSchema = new Schema(
  {
    isEnabled: {
      type: Boolean,
      default: true,
    },

    phoneNumber: {
      type: String,
      trim: true,
      maxlength: 20,
    },

    defaultLabel: {
      type: String,
      trim: true,
      maxlength: 50,
      default: 'Chat with us',
    },

    defaultMessage: {
      type: String,
      trim: true,
      maxlength: 500,
      default: 'Hi, I need some help.',
    },

    position: {
      type: String,
      enum: ['bottom-left', 'bottom-right'],
      default: 'bottom-left',
    },
  },
  {
    _id: false,
  },
);
/*
 * ============================================================
 * STOREFRONT SETTINGS
 * ============================================================
 */

const storefrontSettingsSchema = new Schema(
  {
    /*
     * ========================================================
     * GENERAL
     * ========================================================
     */

    general: {
      storeName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100,
      },

      tagline: {
        type: String,
        trim: true,
        maxlength: 200,
      },

      announcementBar: {
        isEnabled: {
          type: Boolean,
          default: false,
        },

        message: {
          type: String,
          trim: true,
          maxlength: 300,
        },

        href: {
          type: String,
          trim: true,
          maxlength: 300,
        },
      },

      isStorefrontEnabled: {
        type: Boolean,
        default: true,
      },
    },
/*
 * ========================================================
 * ORDER SETTINGS
 * ========================================================
 */

orderSettings: {
  codConfirmationMode: {
    type: String,
    enum: ['AUTO', 'MANUAL'],
    default: 'AUTO',
  },
},
    /*
     * ========================================================
     * NAVBAR
     * ========================================================
     */

    navbar: {
      isEnabled: {
        type: Boolean,
        default: true,
      },

      backgroundColor: {
        type: String,
        default: '#FFFFFF',
        trim: true,
      },

      textColor: {
        type: String,
        default: '#1F2937',
        trim: true,
      },

      activeTextColor: {
        type: String,
        default: '#1F5C45',
        trim: true,
      },

      hoverBackgroundColor: {
        type: String,
        default: '#E8F1EC',
        trim: true,
      },

      borderColor: {
        type: String,
        default: '#E5E7EB',
        trim: true,
      },

      logo: {
        mediaId: {
          type: String,
          trim: true,
        },

        url: {
          type: String,
          trim: true,
        },

        publicId: {
          type: String,
          trim: true,
        },

        alt: {
          type: String,
          trim: true,
          maxlength: 150,
        },
      },
      items: {
        type: [navbarItemSchema],
        default: [],
      },
    },

    favicon: {
      mediaId: {
        type: String,
        trim: true,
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
   /*
     * ========================================================
     * WHATSAPP
     * ========================================================
     */

    whatsapp: {
      type: whatsappSettingsSchema,
      default: () => ({}),
    },

    /*
     * ========================================================
     * HOMEPAGE
     * ========================================================
     */

    homepage: {
      isEnabled: {
        type: Boolean,
        default: true,
      },

      sections: {
        type: [homepageSectionSchema],
        default: [],
      },
    },

    /*
     * ========================================================
     * FOOTER
     * ========================================================
     */

    footer: {
      isEnabled: {
        type: Boolean,
        default: true,
      },

      columns: {
        type: [footerColumnSchema],
        default: [],
      },

      copyrightText: {
        type: String,
        trim: true,
        maxlength: 300,
      },
    },

    /*
     * ========================================================
     * THEME
     * ========================================================
     */

    theme: {
      /*
       * ------------------------------------------------------
       * GLOBAL COLORS
       * ------------------------------------------------------
       */

      primaryColor: {
        type: String,
        required: true,
        default: '#1F5C45',
        trim: true,
      },

      secondaryColor: {
        type: String,
        required: true,
        default: '#164536',
        trim: true,
      },

      accentColor: {
        type: String,
        required: true,
        default: '#C5A46D',
        trim: true,
      },

      backgroundColor: {
        type: String,
        required: true,
        default: '#FFFFFF',
        trim: true,
      },

      textColor: {
        type: String,
        required: true,
        default: '#1F2937',
        trim: true,
      },

      buttonColor: {
        type: String,
        required: true,
        default: '#1F5C45',
        trim: true,
      },

      /*
       * ------------------------------------------------------
       * COMPONENT DEFAULTS
       * ------------------------------------------------------
       *
       * These are fallback styles.
       *
       * Specific entity override will later take priority.
       */

      componentDefaults: {
        product: {
          type: productComponentDefaultSchema,
          default: () => ({}),
        },

        banner: {
          type: bannerComponentDefaultSchema,
          default: () => ({}),
        },

        bundle: {
          type: bundleComponentDefaultSchema,
          default: () => ({}),
        },

        category: {
          type: categoryComponentDefaultSchema,
          default: () => ({}),
        },
      },
    },
  },
  {
    timestamps: true,
  },
);

/*
 * ============================================================
 * MODEL
 * ============================================================
 */

export const StorefrontSettings = model(
  'StorefrontSettings',
  storefrontSettingsSchema,
);

export default StorefrontSettings;