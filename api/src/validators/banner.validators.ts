import { z } from 'zod';

/*

* ============================================================
* COMMON SCHEMAS
* ============================================================
  */

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

const bannerImageSchema = z.object({
  mediaId: objectIdSchema,
  url: z.string().url('Invalid image URL'),
  publicId: z.string().trim().min(1, 'Public ID is required'),
  alt: z.string().trim().max(200, 'Alt text cannot exceed 200 characters').optional(),
});

export const bannerPlacementSchema = z.enum([
  'homepage_hero',
  'homepage_secondary',
  'shop',
  'category',
]);

export type BannerPlacement = z.infer<typeof bannerPlacementSchema>;

export const bannerLinkTypeSchema = z.enum(['product', 'category', 'brand', 'custom']);

export type BannerLinkType = z.infer<typeof bannerLinkTypeSchema>;

/*

* ============================================================
* LINK TARGET VALIDATION
* ============================================================
*
* The selected linkType determines which target field is
* allowed/required.
*
* product  -> product
* category -> category
* brand    -> brand
* custom   -> customUrl
* ============================================================
  */

const validateLinkTarget = (
  data: {
    linkType?: BannerLinkType;
    product?: string;
    category?: string;
    brand?: string;
    customUrl?: string;
  },
  ctx: z.RefinementCtx,
): void => {
  if (!data.linkType) {
    const hasTarget = data.product || data.category || data.brand || data.customUrl;

    if (hasTarget) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['linkType'],
        message: 'Link type is required when a link target is provided',
      });
    }

    return;
  }

  switch (data.linkType) {
    case 'product': {
      if (!data.product) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['product'],
          message: 'Product is required for product link',
        });
      }

      if (data.category || data.brand || data.customUrl) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['linkType'],
          message: 'Only product target can be provided for product link',
        });
      }

      break;
    }

    case 'category': {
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
          message: 'Only category target can be provided for category link',
        });
      }

      break;
    }

    case 'brand': {
      if (!data.brand) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['brand'],
          message: 'Brand is required for brand link',
        });
      }

      if (data.product || data.category || data.customUrl) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['linkType'],
          message: 'Only brand target can be provided for brand link',
        });
      }

      break;
    }

    case 'custom': {
      if (!data.customUrl) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['customUrl'],
          message: 'Custom URL is required for custom link',
        });
      }

      if (data.product || data.category || data.brand) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['linkType'],
          message: 'Only custom URL can be provided for custom link',
        });
      }

      break;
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
    startAt?: string;
    endAt?: string;
  },
  ctx: z.RefinementCtx,
): void => {
  if (data.startAt && data.endAt && new Date(data.endAt) <= new Date(data.startAt)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['endAt'],
      message: 'End date must be greater than start date',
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
      .max(150, 'Banner title cannot exceed 150 characters'),

    subtitle: z.string().trim().max(250, 'Banner subtitle cannot exceed 250 characters').optional(),

    description: z
      .string()
      .trim()
      .max(500, 'Banner description cannot exceed 500 characters')
      .optional(),

    desktopImage: bannerImageSchema,

    mobileImage: bannerImageSchema.nullable().optional(),

    buttonText: z.string().trim().max(50, 'Button text cannot exceed 50 characters').optional(),

    linkType: bannerLinkTypeSchema.optional(),

    product: objectIdSchema.optional(),

    category: objectIdSchema.optional(),

    brand: objectIdSchema.optional(),

    customUrl: z
      .string()
      .trim()
      .url('Invalid custom URL')
      .max(500, 'Custom URL cannot exceed 500 characters')
      .optional(),

    placement: bannerPlacementSchema.default('homepage_hero'),

    sortOrder: z
      .number()
      .int('Sort order must be an integer')
      .min(0, 'Sort order cannot be negative')
      .default(0),

    isActive: z.boolean().default(true),

    startAt: z.string().datetime().optional(),

    endAt: z.string().datetime().optional(),
  })
  .superRefine((data, ctx) => {
    validateLinkTarget(data, ctx);
    validateSchedule(data, ctx);
  });

export type CreateBannerInput = z.infer<typeof createBannerValidator>;

/*

* ============================================================
* UPDATE BANNER
* ============================================================
*
* All fields are optional because update operations are partial.
* ============================================================
  */

export const updateBannerValidator = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Banner title is required')
      .max(150, 'Banner title cannot exceed 150 characters')
      .optional(),

    subtitle: z.string().trim().max(250, 'Banner subtitle cannot exceed 250 characters').optional(),

    description: z
      .string()
      .trim()
      .max(500, 'Banner description cannot exceed 500 characters')
      .optional(),

    desktopImage: bannerImageSchema.optional(),

    mobileImage: bannerImageSchema.nullable().optional(),

    buttonText: z.string().trim().max(50, 'Button text cannot exceed 50 characters').optional(),

    linkType: bannerLinkTypeSchema.optional(),

    product: objectIdSchema.optional(),

    category: objectIdSchema.optional(),

    brand: objectIdSchema.optional(),

    customUrl: z
      .string()
      .trim()
      .url('Invalid custom URL')
      .max(500, 'Custom URL cannot exceed 500 characters')
      .optional(),

    placement: bannerPlacementSchema.optional(),

    sortOrder: z
      .number()
      .int('Sort order must be an integer')
      .min(0, 'Sort order cannot be negative')
      .optional(),

    isActive: z.boolean().optional(),

    startAt: z.string().datetime().optional(),

    endAt: z.string().datetime().optional(),
  })
  .superRefine((data, ctx) => {
    /*
     * Link validation is only applied when link-related fields
     * are actually being updated.
     *
     * The service remains responsible for merging these values
     * with the existing banner document.
     */
    const hasLinkFields =
      data.linkType !== undefined ||
      data.product !== undefined ||
      data.category !== undefined ||
      data.brand !== undefined ||
      data.customUrl !== undefined;

    if (hasLinkFields) {
      validateLinkTarget(data, ctx);
    }

    validateSchedule(data, ctx);
  });

export type UpdateBannerInput = z.infer<typeof updateBannerValidator>;

/*

* ============================================================
* BANNER ID
* ============================================================
  */

export const bannerIdValidator = z.object({
  bannerId: objectIdSchema,
});

export type BannerIdInput = z.infer<typeof bannerIdValidator>;

/*

* ============================================================
* BANNER QUERY
* ============================================================
  */

export const bannerQueryValidator = z.object({
  placement: bannerPlacementSchema.optional(),

  isActive: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional(),

  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type BannerQueryInput = z.infer<typeof bannerQueryValidator>;
