import { z } from 'zod';

/*
 * ============================================================
 * COMMON SCHEMAS
 * ============================================================
 */

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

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
  'category',
  'brand',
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
 * `category` has two valid meanings:
 *
 * 1. placement === "category"
 *    → category determines where the banner is displayed.
 *
 * 2. linkType === "category"
 *    → category determines the CTA destination.
 *
 * Therefore category must NOT automatically be treated as a
 * CTA target when placement is "category".
 *
 * VALID:
 * placement = category
 * category = Lipstick
 * linkType = product
 * product = Product A
 *
 * INVALID:
 * placement = homepage_hero
 * category = Lipstick
 * linkType = product
 * product = Product A
 *
 * ============================================================
 */

type LinkTargetValidationData = {
  linkType?: BannerLinkType;
  placement?: BannerPlacement;
  product?: string;
  category?: string;
  brand?: string;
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
      data.brand ||
      data.customUrl ||
      (data.category && data.placement !== 'category');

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
      (data.category && data.placement !== 'category') ||
      data.brand ||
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

    if (data.product || data.brand || data.customUrl) {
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
      (data.category && data.placement !== 'category') ||
      data.product ||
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
      (data.category && data.placement !== 'category') ||
      data.product ||
      data.brand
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

    category: objectIdSchema.optional(),

    brand: objectIdSchema.optional(),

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
 *
 * Update is intentionally partial.
 *
 * The service merges the update payload with the existing
 * Banner document and validates the final state.
 *
 * Therefore:
 *
 * - field format validation happens here
 * - final CTA/placement relationship is handled by service
 * - final schedule is handled by service
 *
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

    category: objectIdSchema.optional(),

    brand: objectIdSchema.optional(),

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
 *
 * Used by admin banner listing.
 *
 * Supported:
 *
 * search
 * placement
 * status
 * page
 * limit
 *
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