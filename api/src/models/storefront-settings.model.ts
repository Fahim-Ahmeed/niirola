
import { Schema, model } from 'mongoose';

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
  },
  { _id: false },
);

const storefrontSettingsSchema = new Schema(
  {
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

    navbar: {
      isEnabled: {
        type: Boolean,
        default: true,
      },

      items: {
        type: [navbarItemSchema],
        default: [],
      },
    },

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

    theme: {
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
    },
  },
  {
    timestamps: true,
  },
);

export const StorefrontSettings = model(
  'StorefrontSettings',
  storefrontSettingsSchema,
);

export default StorefrontSettings;

