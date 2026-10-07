import { z } from 'zod';

/* -------------------------------------------------------------------------- */
/* Shared                                                                     */
/* -------------------------------------------------------------------------- */

export const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId');

/* -------------------------------------------------------------------------- */
/* Product Rich Text                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Supported inline marks.
 *
 * - bold
 * - italic
 * - strike
 * - underline
 * - code
 * - link
 *
 * Tiptap-compatible mark structure.
 */
const richTextMarkSchema = z
  .object({
    type: z.enum([
      'bold',
      'italic',
      'strike',
      'underline',
      'code',
      'link',
    ]),

    attrs: z.record(z.string(), z.unknown()).optional(),
  })
  .strict();

/**
 * Inline text node.
 */
const richTextTextNodeSchema = z
  .object({
    type: z.literal('text'),

    text: z.string().min(1),

    marks: z.array(richTextMarkSchema).optional(),
  })
  .strict();

/**
 * Hard break.
 */
const richTextHardBreakNodeSchema = z
  .object({
    type: z.literal('hardBreak'),

    marks: z.array(richTextMarkSchema).optional(),
  })
  .strict();

/**
 * Inline content.
 */
const richTextInlineNodeSchema = z.union([
  richTextTextNodeSchema,
  richTextHardBreakNodeSchema,
]);

/**
 * Paragraph.
 */
const richTextParagraphSchema = z
  .object({
    type: z.literal('paragraph'),

    attrs: z.record(z.string(), z.unknown()).optional(),

    content: z.array(richTextInlineNodeSchema).optional(),
  })
  .strict();

/**
 * Heading.
 *
 * level:
 * 1 = h1
 * 2 = h2
 * 3 = h3
 * 4 = h4
 * 5 = h5
 * 6 = h6
 */
const richTextHeadingSchema = z
  .object({
    type: z.literal('heading'),

    attrs: z
      .object({
        level: z.number().int().min(1).max(6),
      })
      .strict(),

    content: z.array(richTextInlineNodeSchema).optional(),
  })
  .strict();

/**
 * List item.
 *
 * A list item normally contains one or more block nodes.
 */
const richTextListItemSchema: z.ZodType<unknown> = z.lazy(() =>
  z
    .object({
      type: z.literal('listItem'),

      content: z
        .array(
          z.union([
            richTextParagraphSchema,
            richTextHeadingSchema,
          ]),
        )
        .min(1),
    })
    .strict(),
);

/**
 * Bullet list.
 */
const richTextBulletListSchema: z.ZodType<unknown> = z.lazy(() =>
  z
    .object({
      type: z.literal('bulletList'),

      content: z.array(
        richTextListItemSchema as z.ZodTypeAny,
      ),
    })
    .strict(),
);

/**
 * Ordered list.
 */
const richTextOrderedListSchema: z.ZodType<unknown> = z.lazy(() =>
  z
    .object({
      type: z.literal('orderedList'),

      attrs: z
        .object({
          start: z.number().int().min(1).optional(),
        })
        .strict()
        .optional(),

      content: z.array(
        richTextListItemSchema as z.ZodTypeAny,
      ),
    })
    .strict(),
);

/**
 * Blockquote.
 */
const richTextBlockquoteSchema: z.ZodType<unknown> = z.lazy(() =>
  z
    .object({
      type: z.literal('blockquote'),

      content: z
        .array(
          z.union([
            richTextParagraphSchema,
            richTextHeadingSchema,
            richTextBulletListSchema as z.ZodTypeAny,
            richTextOrderedListSchema as z.ZodTypeAny,
          ]),
        )
        .min(1),
    })
    .strict(),
);

/**
 * Horizontal rule.
 */
const richTextHorizontalRuleSchema = z
  .object({
    type: z.literal('horizontalRule'),
  })
  .strict();

/**
 * Top-level block node.
 */
const richTextBlockNodeSchema: z.ZodType<unknown> = z.lazy(() =>
  z.union([
    richTextParagraphSchema,
    richTextHeadingSchema,
    richTextBulletListSchema as z.ZodTypeAny,
    richTextOrderedListSchema as z.ZodTypeAny,
    richTextBlockquoteSchema as z.ZodTypeAny,
    richTextHorizontalRuleSchema,
  ]),
);

/**
 * Complete rich-text document.
 *
 * Tiptap-compatible JSON document.
 */
export const richTextContentSchema = z
  .object({
    type: z.literal('doc'),

    content: z
      .array(
        richTextBlockNodeSchema as z.ZodTypeAny,
      )
      .default([]),
  })
  .strict();

/* -------------------------------------------------------------------------- */
/* Product Description Section                                               */
/* -------------------------------------------------------------------------- */

/**
 * Product description sections.
 *
 * Supported sections:
 *
 * - overview
 * - keyFeatures
 * - howToUse
 *
 * Each section stores a Tiptap-compatible JSON document.
 */
const productDescriptionSectionSchema = z
  .object({
    key: z.enum([
      'overview',
      'keyFeatures',
      'howToUse',
    ]),

    title: z
      .string()
      .trim()
      .max(100)
      .optional(),

    content: richTextContentSchema,

    isActive: z.boolean().default(true),

    sortOrder: z
      .number()
      .int()
      .min(0)
      .default(0),
  })
  .strict();

/**
 * Product description sections collection.
 *
 * Each section key must be unique within a product.
 */
const productDescriptionSectionsSchema = z
  .array(productDescriptionSectionSchema)
  .default([])
  .superRefine((sections, ctx) => {
    const keys = sections.map(
      (section) => section.key,
    );

    const uniqueKeys = new Set(keys);

    if (uniqueKeys.size !== keys.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          'Each description section key must be unique',
      });
    }
  });

/* -------------------------------------------------------------------------- */
/* Product Image                                                              */
/* -------------------------------------------------------------------------- */

export const productImageSchema = z
  .object({
    mediaId: objectIdSchema,

    alt: z
      .string()
      .trim()
      .max(200)
      .optional(),

    isPrimary: z
      .boolean()
      .default(false),

    sortOrder: z
      .number()
      .int()
      .min(0)
      .default(0),
  })
  .strict();

/* -------------------------------------------------------------------------- */
/* Product Images Validation                                                  */
/* -------------------------------------------------------------------------- */

export const validateProductImages = (
  images: z.infer<typeof productImageSchema>[],
) => {
  if (images.length === 0) {
    return false;
  }

  const mediaIds = images.map(
    (image) => image.mediaId,
  );

  const uniqueMediaIds = new Set(mediaIds);

  if (
    uniqueMediaIds.size !==
    mediaIds.length
  ) {
    return false;
  }

  const primaryImages = images.filter(
    (image) => image.isPrimary,
  );

  return primaryImages.length === 1;
};

/* -------------------------------------------------------------------------- */
/* Attributes                                                                 */
/* -------------------------------------------------------------------------- */

export const attributesSchema = z.record(
  z.string(),
  z.string().trim().min(1),
);

/* -------------------------------------------------------------------------- */
/* YouTube URL                                                                */
/* -------------------------------------------------------------------------- */

const youtubeUrlSchema = z
  .string()
  .trim()
  .url()
  .refine(
    (url) => {
      try {
        const parsedUrl = new URL(url);

        return (
          parsedUrl.hostname ===
            'youtube.com' ||
          parsedUrl.hostname ===
            'www.youtube.com' ||
          parsedUrl.hostname ===
            'youtu.be' ||
          parsedUrl.hostname ===
            'www.youtu.be'
        );
      } catch {
        return false;
      }
    },
    {
      message: 'Invalid YouTube URL',
    },
  );

/* -------------------------------------------------------------------------- */
/* Variant Image                                                              */
/* -------------------------------------------------------------------------- */

export const variantImageSchema = z
  .object({
    mediaId: objectIdSchema,

    alt: z
      .string()
      .trim()
      .max(200)
      .optional(),

    isPrimary: z
      .boolean()
      .default(false),

    sortOrder: z
      .number()
      .int()
      .min(0)
      .default(0),
  })
  .strict();

/* -------------------------------------------------------------------------- */
/* Variant Images Validation                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Variant images are optional.
 *
 * If images are provided:
 * - At least one image must exist
 * - No duplicate media IDs
 * - Exactly one primary image
 */
export const validateVariantImages = (
  images: z.infer<typeof variantImageSchema>[],
) => {
  if (images.length === 0) {
    return false;
  }

  const mediaIds = images.map(
    (image) => image.mediaId,
  );

  const uniqueMediaIds = new Set(mediaIds);

  if (
    uniqueMediaIds.size !==
    mediaIds.length
  ) {
    return false;
  }

  const primaryImages = images.filter(
    (image) => image.isPrimary,
  );

  return primaryImages.length === 1;
};

/* -------------------------------------------------------------------------- */
/* Product Variant                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Variant validation remains here for COMPLETE product creation.
 *
 * Important:
 * This does NOT mean Product owns Variant CRUD.
 *
 * ProductVariant still has its own:
 * - model
 * - service
 * - controller
 * - routes
 * - CRUD
 *
 * This schema is only used when the complete Product creation endpoint
 * creates Product + initial Variants together.
 */
export const createProductVariantSchema = z
  .object({
    sku: z
      .string()
      .trim()
      .min(1, 'SKU is required')
      .max(
        100,
        'SKU cannot exceed 100 characters',
      )
      .transform((value) =>
        value.toUpperCase(),
      ),

    price: z
      .number()
      .min(0, 'Price cannot be negative'),

    discountPrice: z
      .number()
      .min(
        0,
        'Discount price cannot be negative',
      )
      .optional(),

    buyingPrice: z
      .number()
      .min(
        0,
        'Buying price cannot be negative',
      ),

    stockQuantity: z
      .number()
      .int()
      .min(
        0,
        'Stock quantity cannot be negative',
      )
      .default(0),

    lowStockThreshold: z
      .number()
      .int()
      .min(
        0,
        'Low stock threshold cannot be negative',
      )
      .default(5),

    unitName: z
      .string()
      .trim()
      .max(
        30,
        'Unit name cannot exceed 30 characters',
      )
      .optional(),

    weight: z
      .number()
      .min(
        1,
        'Weight must be at least 1',
      ),

    attributes:
      attributesSchema.default({}),

    images: z
      .array(variantImageSchema)
      .default([])
      .superRefine((images, ctx) => {
        if (images.length === 0) {
          return;
        }

        if (!validateVariantImages(images)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message:
              'Variant must have exactly one primary image and no duplicate images',
          });
        }
      }),

    isActive: z
      .boolean()
      .default(true),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (
      data.discountPrice !==
        undefined &&
      data.discountPrice >
        data.price
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['discountPrice'],
        message:
          'Discount price cannot exceed price',
      });
    }

    if (
      data.buyingPrice >
      data.price
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['buyingPrice'],
        message:
          'Buying price cannot exceed price',
      });
    }
  });

/* -------------------------------------------------------------------------- */
/* Complete Product Fields                                                    */
/* -------------------------------------------------------------------------- */

const completeProductFields = {
  name: z
    .string()
    .trim()
    .min(
      2,
      'Product name must be at least 2 characters',
    )
    .max(
      150,
      'Product name cannot exceed 150 characters',
    ),

  slug: z
    .string()
    .trim()
    .min(
      2,
      'Slug must be at least 2 characters',
    )
    .max(
      180,
      'Slug cannot exceed 180 characters',
    )
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      'Slug must contain only lowercase letters, numbers and hyphens',
    ),

  shortDescription: z
    .string()
    .trim()
    .max(500)
    .optional(),

  /**
   * Legacy/plain product description.
   *
   * Existing products continue using this field.
   *
   * New structured descriptions use
   * descriptionSections.
   */
  description: z
    .string()
    .trim()
    .min(
      10,
      'Description must be at least 10 characters',
    ),

  /**
   * Structured product description.
   *
   * Each section contains Tiptap-compatible JSON.
   *
   * Existing products can continue with an empty array.
   */
  descriptionSections:
    productDescriptionSectionsSchema,

  brand: objectIdSchema,

categories: z
  .array(objectIdSchema)
  .min(1, 'At least one category is required'),

  condition: z.enum([
    'new',
    'box_packed',
  ]),

  videoUrl:
    youtubeUrlSchema.optional(),

  images: z
    .array(productImageSchema)
    .min(
      1,
      'At least one product image is required',
    )
    .refine(
      validateProductImages,
      {
        message:
          'Product must have exactly one primary image and no duplicate images',
      },
    ),

  attributes: attributesSchema,

  initialSoldCount: z
    .number()
    .min(0)
    .default(0),
};

/* -------------------------------------------------------------------------- */
/* Complete Product Creation                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Complete product creation.
 *
 * Product + initial variants are created together.
 *
 * Draft creation is intentionally separate and does NOT require variants.
 */
export const createProductValidator =
  z
    .object({
      ...completeProductFields,

      variants: z
        .array(
          createProductVariantSchema,
        )
        .min(
          1,
          'At least one product variant is required',
        ),
    })
    .strict();

/* -------------------------------------------------------------------------- */
/* Complete Product Update                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Normal product field update.
 *
 * Variants are intentionally excluded.
 * Status is intentionally excluded.
 *
 * Variant updates are handled by ProductVariant service.
 */
export const updateProductValidator =
  z
    .object(completeProductFields)
    .partial()
    .strict();

/* -------------------------------------------------------------------------- */
/* Product Draft Creation                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Draft can be incomplete.
 *
 * Variants are intentionally NOT included.
 *
 * Product draft and ProductVariant remain separate resources.
 */
export const createProductDraftValidator =
  z
    .object({
      name: z
        .string()
        .trim()
        .max(150)
        .optional(),

      slug: z
        .string()
        .trim()
        .max(180)
        .regex(
          /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
          'Slug must contain only lowercase letters, numbers and hyphens',
        )
        .optional(),

      shortDescription: z
        .string()
        .trim()
        .max(500)
        .optional(),

      description: z
        .string()
        .trim()
        .optional(),

      /**
       * Structured Tiptap product description.
       */
      descriptionSections:
        productDescriptionSectionsSchema,

      brand:
        objectIdSchema.optional(),

      categories: z
  .array(objectIdSchema)
  .optional(),


      condition: z
        .enum([
          'new',
          'box_packed',
        ])
        .optional(),

      videoUrl:
        youtubeUrlSchema.optional(),

      images: z
        .array(productImageSchema)
        .default([]),

      attributes:
        attributesSchema.default({}),

      initialSoldCount: z
        .number()
        .min(0)
        .default(0),
    })
    .strict();

/* -------------------------------------------------------------------------- */
/* Product Draft Update                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Used by draft autosave/update.
 *
 * Partial + permissive.
 *
 * Variants are intentionally excluded.
 */
export const updateProductDraftValidator =
  createProductDraftValidator.partial();

/* -------------------------------------------------------------------------- */
/* Publish Product Validator                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Product fields required before publishing.
 *
 * Variant validation is handled separately by ProductVariant.
 *
 * Publishing additionally checks in the service that the Product
 * has at least one active ProductVariant.
 */
export const publishProductValidator =
  z
    .object({
      name: completeProductFields.name,

      slug: completeProductFields.slug,

      shortDescription:
        completeProductFields.shortDescription,

      description:
        completeProductFields.description,

      descriptionSections:
        completeProductFields.descriptionSections,

      brand:
        completeProductFields.brand,

      categories:
  completeProductFields.categories,

      condition:
        completeProductFields.condition,

      videoUrl:
        completeProductFields.videoUrl,

      images:
        completeProductFields.images,

      attributes:
        completeProductFields.attributes,

      initialSoldCount:
        completeProductFields.initialSoldCount,
    })
    .strict();

/* -------------------------------------------------------------------------- */
/* Admin Product Query                                                        */
/* -------------------------------------------------------------------------- */

export const getAdminProductsQueryValidator =
  z.object({
    status: z
      .enum([
        'active',
        'inactive',
        'draft',
        'all',
      ])
      .default('all'),

    search: z
      .string()
      .trim()
      .max(100)
      .optional(),

    sortBy: z
      .enum([
        'createdAt',
        'name',
        'price',
        'stock',
      ])
      .default('createdAt'),

    sortOrder: z
      .enum([
        'asc',
        'desc',
      ])
      .default('desc'),

    page: z
      .coerce
      .number()
      .int()
      .min(1)
      .default(1),

    limit: z
      .coerce
      .number()
      .int()
      .min(1)
      .max(50)
      .default(12),
  });

/* -------------------------------------------------------------------------- */
/* Public Product Query                                                       */
/* -------------------------------------------------------------------------- */

export const getProductsQueryValidator =
  z.object({
    search: z
      .string()
      .trim()
      .max(100)
      .optional(),

    category: z
      .string()
      .trim()
      .max(180)
      .optional(),

    brand: z
      .string()
      .trim()
      .max(180)
      .optional(),
    ids: z
      .string()
      .trim()
      .optional()
      .refine(
        (value) => {
          if (!value) {
            return true;
          }

          const ids = value
            .split(',')
            .map((id) => id.trim())
            .filter(Boolean);

          return (
            ids.length >= 1 &&
            ids.length <= 10 &&
            ids.every((id) =>
              objectIdSchema.safeParse(id).success,
            )
          );
        },
        {
          message:
            'ids must contain 1 to 10 valid ObjectIds',
        },
      ),
    minPrice: z
      .coerce
      .number()
      .min(0)
      .optional(),

    maxPrice: z
      .coerce
      .number()
      .min(0)
      .optional(),

    minRating: z
      .coerce
      .number()
      .min(0)
      .max(5)
      .optional(),

    inStock: z
      .enum(['true', 'false'])
      .transform(
        (value) => value === 'true',
      )
      .optional(),

    discount: z
      .enum(['true', 'false'])
      .transform(
        (value) => value === 'true',
      )
      .optional(),

    condition: z
      .enum([
        'new',
        'box_packed',
      ])
      .optional(),

    sort: z
      .enum([
        'featured',
        'newest',
        'price_asc',
        'price_desc',
        'rating',
        'best_selling',
      ])
      .default('featured'),

    page: z
      .coerce
      .number()
      .int()
      .min(1)
      .default(1),

    limit: z
      .coerce
      .number()
      .int()
      .min(1)
      .max(50)
      .default(12),

    /**
     * Dynamic cosmetics/product attributes.
     *
     * Examples:
     * attribute.skinType=oily
     * attribute.finish=matte
     * attribute.coverage=full
     */
    attribute: z
      .preprocess(
        (value) => {
          if (
            typeof value === 'string'
          ) {
            try {
              return JSON.parse(value);
            } catch {
              return value;
            }
          }

          return value;
        },
        z.record(
          z.string()
            .trim()
            .max(50),
          z.string()
            .trim()
            .max(200),
        ),
      )
      .optional(),
  });

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export type CreateProductVariantInput =
  z.infer<
    typeof createProductVariantSchema
  >;
export const getRelatedProductsQueryValidator = z.object({
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(8)
    .default(6),
});
export const updateProductMerchandisingValidator = z
    .object({
        isFeatured: z.boolean().optional(),

        priority: z.coerce
            .number()
            .int()
            .min(0)
            .max(10000)
            .optional(),

        searchBoost: z.coerce
            .number()
            .min(0)
            .max(100)
            .optional(),
    })
    .refine(
        (data) =>
            Object.keys(data).length > 0,
        {
            message:
                'At least one merchandising field is required',
        },
    );
export type CreateProductInput =
  z.infer<
    typeof createProductValidator
  >;

export type UpdateProductInput =
  z.infer<
    typeof updateProductValidator
  >;

export type CreateProductDraftInput =
  z.infer<
    typeof createProductDraftValidator
  >;

export type UpdateProductDraftInput =
  z.infer<
    typeof updateProductDraftValidator
  >;

export type GetProductsQuery =
  z.infer<
    typeof getProductsQueryValidator
  >;

export type PublishProductInput =
  z.infer<
    typeof publishProductValidator
  >;

export type GetAdminProductsQuery =
  z.infer<
    typeof getAdminProductsQueryValidator
  >;

export type RichTextContent =
  z.infer<
    typeof richTextContentSchema
  >;
  export const getProductSuggestionsQueryValidator = z.object({
  q: z
    .string()
    .trim()
    .min(2, 'Search query must be at least 2 characters')
    .max(80, 'Search query is too long'),
});