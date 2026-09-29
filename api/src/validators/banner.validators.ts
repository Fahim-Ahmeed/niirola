
import { z } from 'zod';

/*
 * ============================================================
 * COMMON SCHEMAS
 * ============================================================
 */

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

const objectIdArraySchema = z
  .array(objectIdSchema)
  .min(1, 'At least one target is required')
  .superRefine((ids, ctx) => {
    const uniqueIds = new Set(ids.map((id) => id.toLowerCase()));

    if (uniqueIds.size !== ids.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Duplicate target IDs are not allowed',
      });
    }
  });

const bannerImageSchema = z.object({
  mediaId: objectIdSchema,

  url: z.string().url('Invalid image URL'),

  publicId: z
    .string()
    .trim()
    .min(1, 'Public ID is required'),

  alt: z
    .string()
    .trim()
    .max(200, 'Alt text cannot exceed 200 characters')
    .optional(),
});

/*
 * ============================================================
 * BANNER PLACEMENTS
 * ============================================================
 */

export const bannerPlacementSchema = z.enum([
  'homepage_hero',
  'homepage_secondary',
  'shop',
  'category',
  'brand',
]);

export type BannerPlacement = z.infer<
  typeof bannerPlacementSchema
>;

/*
 * ============================================================
 * BANNER LINK TYPES
 * ============================================================
 */

export const bannerLinkTypeSchema = z.enum([
  'product',
  'products',
  'category',
  'categories',
  'brand',
  'brands',
  'bundle',
  'bundles',
  'custom',
]);

export type BannerLinkType = z.infer<
  typeof bannerLinkTypeSchema
>;

/*
 * ============================================================
 * LINK TARGET VALIDATION
 * ============================================================
 *
 * Supported:
 *
 * product    → one product
 * products   → multiple products
 * category   → one category
 * categories → multiple categories
 * brand      → one brand
 * brands     → multiple brands
 * custom     → custom URL
 *
 * Category placement still uses `category` as its display
 * reference independently from CTA target configuration.
 *
 * ============================================================
 */

type LinkTargetValidationData = {
  linkType?: BannerLinkType;
  placement?: BannerPlacement;

  product?: string;
  products?: string[];

  category?: string;
  categories?: string[];
bundle?: string;
bundles?: string[];
  brand?: string;
  brands?: string[];

  customUrl?: string;
};

const validateLinkTarget = (
  data: LinkTargetValidationData,
  ctx: z.RefinementCtx,
): void => {
  /*
   * ----------------------------------------------------------
   * NO LINK TYPE
   * ----------------------------------------------------------
   */

  if (!data.linkType) {
    const hasTarget =
      data.product ||
      data.products?.length ||
      data.brand ||
      data.brands?.length ||
        data.bundle ||
  data.bundles?.length ||
      data.customUrl ||
      (data.category &&
        data.placement !== 'category') ||
      data.categories?.length;

    if (hasTarget) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['linkType'],
        message:
          'Link type is required when a link target is provided',
      });
    }

    return;
  }

  /*
   * ----------------------------------------------------------
   * PRODUCT LINK
   * ----------------------------------------------------------
   */

  if (data.linkType === 'product') {
    if (!data.product) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['product'],
        message: 'Product is required for product link',
      });
    }

    if (
      data.products?.length ||
      (data.category &&
        data.placement !== 'category') ||
      data.categories?.length ||
      data.brand ||
      data.brands?.length ||
      data.bundles?.length ||
data.bundle ||
      data.customUrl
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['linkType'],
        message:
          'Only product target can be provided for product link',
      });
    }

    return;
  }

  /*
   * ----------------------------------------------------------
   * MULTIPLE PRODUCTS LINK
   * ----------------------------------------------------------
   */

  if (data.linkType === 'products') {
    if (!data.products?.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['products'],
        message:
          'At least one product is required for products link',
      });
    }

    if (
      data.product ||
      (data.category &&
        data.placement !== 'category') ||
      data.categories?.length ||
      data.brand ||
      data.brands?.length ||
      data.bundle ||
data.bundles?.length ||
      data.customUrl
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['linkType'],
        message:
          'Only products target can be provided for products link',
      });
    }

    return;
  }

  /*
   * ----------------------------------------------------------
   * CATEGORY LINK
   * ----------------------------------------------------------
   */

  if (data.linkType === 'category') {
    if (!data.category) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['category'],
        message: 'Category is required for category link',
      });
    }

    if (
      data.product ||
      data.products?.length ||
      data.categories?.length ||
      data.brand ||
      data.brands?.length ||
      data.bundle ||
data.bundles?.length ||
      data.customUrl
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['linkType'],
        message:
          'Only category target can be provided for category link',
      });
    }

    return;
  }

  /*
   * ----------------------------------------------------------
   * MULTIPLE CATEGORIES LINK
   * ----------------------------------------------------------
   */

  if (data.linkType === 'categories') {
    if (!data.categories?.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['categories'],
        message:
          'At least one category is required for categories link',
      });
    }

    if (
      data.product ||
      data.products?.length ||
      data.category ||
      data.brand ||
      data.brands?.length ||
      data.bundle ||
data.bundles?.length ||
      data.customUrl
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['linkType'],
        message:
          'Only categories target can be provided for categories link',
      });
    }

    return;
  }

  /*
 * ----------------------------------------------------------
 * BUNDLE LINK
 * ----------------------------------------------------------
 */

if (data.linkType === 'bundle') {
  if (!data.bundle) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['bundle'],
      message: 'Bundle is required for bundle link',
    });
  }

  if (
    data.product ||
    data.products?.length ||
    (data.category &&
      data.placement !== 'category') ||
    data.categories?.length ||
    data.brand ||
    data.brands?.length ||
    data.bundles?.length ||
    data.customUrl
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['linkType'],
      message:
        'Only bundle target can be provided for bundle link',
    });
  }

  return;
}

/*
 * ----------------------------------------------------------
 * MULTIPLE BUNDLES LINK
 * ----------------------------------------------------------
 */

if (data.linkType === 'bundles') {
  if (!data.bundles?.length) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['bundles'],
      message:
        'At least one bundle is required for bundles link',
    });
  }

  if (
    data.product ||
    data.products?.length ||
    (data.category &&
      data.placement !== 'category') ||
    data.categories?.length ||
    data.brand ||
    data.brands?.length ||
    data.bundle ||
    data.customUrl
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['linkType'],
      message:
        'Only bundles target can be provided for bundles link',
    });
  }

  return;
}

  /*
   * ----------------------------------------------------------
   * BRAND LINK
   * ----------------------------------------------------------
   */

  if (data.linkType === 'brand') {
    if (!data.brand) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['brand'],
        message: 'Brand is required for brand link',
      });
    }

    if (
      data.product ||
      data.products?.length ||
      (data.category &&
        data.placement !== 'category') ||
      data.categories?.length ||
      data.brands?.length ||
      data.bundle ||
data.bundles?.length ||
      data.customUrl
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['linkType'],
        message:
          'Only brand target can be provided for brand link',
      });
    }

    return;
  }

  /*
   * ----------------------------------------------------------
   * MULTIPLE BRANDS LINK
   * ----------------------------------------------------------
   */

  if (data.linkType === 'brands') {
    if (!data.brands?.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['brands'],
        message:
          'At least one brand is required for brands link',
      });
    }

    if (
      data.product ||
      data.products?.length ||
      (data.category &&
        data.placement !== 'category') ||
      data.categories?.length ||
      data.brand ||
      data.bundle ||
data.bundles?.length ||
      data.customUrl
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['linkType'],
        message:
          'Only brands target can be provided for brands link',
      });
    }

    return;
  }

  /*
   * ----------------------------------------------------------
   * CUSTOM LINK
   * ----------------------------------------------------------
   */

  if (data.linkType === 'custom') {
    if (!data.customUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['customUrl'],
        message: 'Custom URL is required for custom link',
      });
    }

    if (
      data.product ||
      data.products?.length ||
      (data.category &&
        data.placement !== 'category') ||
      data.categories?.length ||
      data.brand ||
      data.brands?.length ||
      data.bundle ||
      data.bundles?.length
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['linkType'],
        message:
          'Only custom URL can be provided for custom link',
      });
    }
  }
};

/*
 * ============================================================
 * DATE VALIDATION
 * ============================================================
 */

const validateSchedule = (
  data: {
    startAt?: string | null;
    endAt?: string | null;
  },
  ctx: z.RefinementCtx,
): void => {
  if (!data.startAt || !data.endAt) {
    return;
  }

  const startAt = new Date(data.startAt);
  const endAt = new Date(data.endAt);

  if (Number.isNaN(startAt.getTime())) {
    return;
  }

  if (Number.isNaN(endAt.getTime())) {
    return;
  }

  if (endAt <= startAt) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['endAt'],
      message:
        'End date must be greater than start date',
    });
  }
};

/*
 * ============================================================
 * CREATE BANNER
 * ============================================================
 */

export const createBannerValidator = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Banner title is required')
      .max(
        150,
        'Banner title cannot exceed 150 characters',
      ),

    subtitle: z
      .string()
      .trim()
      .max(
        250,
        'Banner subtitle cannot exceed 250 characters',
      )
      .optional(),

    description: z
      .string()
      .trim()
      .max(
        500,
        'Banner description cannot exceed 500 characters',
      )
      .optional(),

    desktopImage: bannerImageSchema,

    mobileImage: bannerImageSchema
      .nullable()
      .optional(),

    buttonText: z
      .string()
      .trim()
      .max(
        50,
        'Button text cannot exceed 50 characters',
      )
      .optional(),

    linkType: bannerLinkTypeSchema.optional(),

    product: objectIdSchema.optional(),

    products: objectIdArraySchema.optional(),

    category: objectIdSchema.optional(),

    categories: objectIdArraySchema.optional(),
bundle: objectIdSchema.optional(),

bundles: objectIdArraySchema.optional(),

    brand: objectIdSchema.optional(),

    brands: objectIdArraySchema.optional(),

    customUrl: z
      .string()
      .trim()
      .url('Invalid custom URL')
      .max(
        500,
        'Custom URL cannot exceed 500 characters',
      )
      .optional(),

    placement: bannerPlacementSchema.default(
      'homepage_hero',
    ),

    sortOrder: z
      .number()
      .int('Sort order must be an integer')
      .min(
        0,
        'Sort order cannot be negative',
      )
      .default(0),

    isActive: z.boolean().default(true),

    startAt: z
      .string()
      .datetime()
      .optional(),

    endAt: z
      .string()
      .datetime()
      .optional(),
  })
  .superRefine((data, ctx) => {
    validateLinkTarget(data, ctx);
    validateSchedule(data, ctx);
  });

export type CreateBannerInput = z.infer<
  typeof createBannerValidator
>;

/*
 * ============================================================
 * UPDATE BANNER
 * ============================================================
 */

export const updateBannerValidator = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Banner title is required')
      .max(
        150,
        'Banner title cannot exceed 150 characters',
      )
      .optional(),

    subtitle: z
      .string()
      .trim()
      .max(
        250,
        'Banner subtitle cannot exceed 250 characters',
      )
      .optional(),

    description: z
      .string()
      .trim()
      .max(
        500,
        'Banner description cannot exceed 500 characters',
      )
      .optional(),

    desktopImage: bannerImageSchema.optional(),

    mobileImage: bannerImageSchema
      .nullable()
      .optional(),

    buttonText: z
      .string()
      .trim()
      .max(
        50,
        'Button text cannot exceed 50 characters',
      )
      .optional(),

    linkType: bannerLinkTypeSchema.optional(),

    product: objectIdSchema.optional(),

    products: objectIdArraySchema.optional(),

    category: objectIdSchema.optional(),

    categories: objectIdArraySchema.optional(),
bundle: objectIdSchema.optional(),

bundles: objectIdArraySchema.optional(),
    brand: objectIdSchema.optional(),

    brands: objectIdArraySchema.optional(),

    customUrl: z
      .string()
      .trim()
      .url('Invalid custom URL')
      .max(
        500,
        'Custom URL cannot exceed 500 characters',
      )
      .optional(),

    placement: bannerPlacementSchema.optional(),

    sortOrder: z
      .number()
      .int('Sort order must be an integer')
      .min(
        0,
        'Sort order cannot be negative',
      )
      .optional(),

    isActive: z.boolean().optional(),

    startAt: z
      .string()
      .datetime()
      .nullable()
      .optional(),

    endAt: z
      .string()
      .datetime()
      .nullable()
      .optional(),
  })
  .superRefine((data, ctx) => {
    validateSchedule(data, ctx);
  });

export type UpdateBannerInput = z.infer<
  typeof updateBannerValidator
>;

/*
 * ============================================================
 * BANNER ID
 * ============================================================
 */

export const bannerIdValidator = z.object({
  bannerId: objectIdSchema,
});

export type BannerIdInput = z.infer<
  typeof bannerIdValidator
>;

/*
 * ============================================================
 * BANNER QUERY
 * ============================================================
 */

export const bannerQueryValidator = z.object({
  search: z
    .string()
    .trim()
    .max(
      100,
      'Search cannot exceed 100 characters',
    )
    .optional(),

  placement: z
    .union([
      bannerPlacementSchema,
      z.literal('all'),
    ])
    .default('all'),

  status: z
    .enum([
      'active',
      'inactive',
      'all',
    ])
    .default('all'),

  page: z.coerce
    .number()
    .int()
    .min(1)
    .default(1),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(20),
});

export type BannerQueryInput = z.infer<
  typeof bannerQueryValidator
>;
