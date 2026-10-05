import { Schema, model, Types } from 'mongoose';

/* -------------------------------------------------------------------------- */
/* Product Image                                                              */
/* -------------------------------------------------------------------------- */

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

/* -------------------------------------------------------------------------- */
/* Rich Text                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Rich text document is intentionally stored as Mixed.
 *
 * The structure is validated at the Zod/application layer.
 *
 * Example:
 *
 * {
 *   type: "doc",
 *   content: [
 *     {
 *       type: "paragraph",
 *       content: [
 *         {
 *           type: "text",
 *           text: "This is ",
 *         },
 *         {
 *           type: "text",
 *           text: "bold",
 *           marks: [{ type: "bold" }]
 *         }
 *       ]
 *     }
 *   ]
 * }
 */
const richTextDocumentSchema = new Schema(
  {
    type: {
      type: String,
      required: true,
      enum: ['doc'],
    },

    content: {
      type: [Schema.Types.Mixed],
      default: [],
    },
  },
  {
    _id: false,
    strict: false,
  },
);

/* -------------------------------------------------------------------------- */
/* Product Description Section                                                */
/* -------------------------------------------------------------------------- */

const productDescriptionSectionSchema = new Schema(
  {
    key: {
      type: String,
      required: true,
      enum: ['overview', 'keyFeatures', 'howToUse'],
    },

    title: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    content: {
      type: richTextDocumentSchema,
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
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

/* -------------------------------------------------------------------------- */
/* Product                                                                    */
/* -------------------------------------------------------------------------- */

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

    /**
     * Legacy/plain product description.
     *
     * Existing products continue using this field.
     *
     * New structured descriptions should use descriptionSections.
     */
    description: {
      type: String,
      trim: true,
    },

    /**
     * Structured product description.
     *
     * Optional so existing products require NO migration.
     */
    descriptionSections: {
      type: [productDescriptionSectionSchema],
      default: [],
    },

    brand: {
      type: Types.ObjectId,
      ref: 'Brand',
    },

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
    status: {
      type: String,
      enum: ['active', 'inactive', 'draft'],
      default: 'active',
      required: true,
    },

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
/* -------------------------------------------------------------------------- */
/* Merchandising                                                              */
/* -------------------------------------------------------------------------- */

isFeatured: {
  type: Boolean,
  default: false,
  index: true,
},

priority: {
  type: Number,
  min: 0,
  default: 0,
  index: true,
},

searchBoost: {
  type: Number,
  min: 0,
  default: 0,
},
    initialSoldCount: {
      type: Number,
      min: 0,
      default: 0,
    },
soldCount: {
  type: Number,
  min: 0,
  default: 0,
  index: true,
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

/* -------------------------------------------------------------------------- */
/* Indexes                                                                    */
/* -------------------------------------------------------------------------- */

productSchema.index({ brand: 1 });
productSchema.index({ category: 1 });
productSchema.index({ categories: 1 });
productSchema.index({ status: 1 });
productSchema.index({
  status: 1,
  isFeatured: 1,
  priority: -1,
  createdAt: -1,
});
productSchema.index({
  'images.mediaId': 1,
});

productSchema.index({
  status: 1,
  category: 1,
});
productSchema.index({ status: 1, categories: 1 });
productSchema.index({
  status: 1,
  brand: 1,
});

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