import { z } from 'zod';

/*
 * ============================================================
 * COMMON SCHEMAS
 * ============================================================
 */

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId');

const hexColorSchema = z
  .string()
  .trim()
  .regex(
    /^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/,
    'Invalid color format',
  );

const opacitySchema = z
  .number()
  .min(0)
  .max(1);

/*
 * ============================================================
 * TARGET TYPE
 * ============================================================
 */

export const APPEARANCE_TARGET_TYPES = [
  'product',
  'banner',
  'bundle',
  'category',
  'brand',
] as const;

export const appearanceTargetTypeSchema = z.enum(
  APPEARANCE_TARGET_TYPES,
);

export type AppearanceTargetType =
  z.infer<typeof appearanceTargetTypeSchema>;

export type AppearanceOverrideTargetType =
  AppearanceTargetType;

/*
 * ============================================================
 * PRODUCT CARD STYLE
 * ============================================================
 */

const productCardStyleSchema = z
  .object({
    cardBackgroundColor:
      hexColorSchema.nullable().optional(),

    cardBorderColor: z
      .union([
        hexColorSchema,
        z.literal('transparent'),
      ])
      .nullable()
      .optional(),

    titleColor:
      hexColorSchema.nullable().optional(),

    descriptionColor:
      hexColorSchema.nullable().optional(),

    priceColor:
      hexColorSchema.nullable().optional(),

    discountPriceColor:
      hexColorSchema.nullable().optional(),

    badgeBackgroundColor:
      hexColorSchema.nullable().optional(),

    badgeTextColor:
      hexColorSchema.nullable().optional(),

    buttonBackgroundColor:
      hexColorSchema.nullable().optional(),

    buttonTextColor:
      hexColorSchema.nullable().optional(),
  })
  .strict();

/*
 * ============================================================
 * PRODUCT DETAILS STYLE
 * ============================================================
 */

const productDetailsStyleSchema = z
  .object({
    backgroundColor:
      hexColorSchema.nullable().optional(),

    titleColor:
      hexColorSchema.nullable().optional(),

    descriptionColor:
      hexColorSchema.nullable().optional(),

    priceColor:
      hexColorSchema.nullable().optional(),

    discountPriceColor:
      hexColorSchema.nullable().optional(),

    buttonBackgroundColor:
      hexColorSchema.nullable().optional(),

    buttonTextColor:
      hexColorSchema.nullable().optional(),
  })
  .strict();

/*
 * ============================================================
 * PRODUCT STYLE
 * ============================================================
 */

const productStyleSchema = z
  .object({
    card:
      productCardStyleSchema.optional(),

    details:
      productDetailsStyleSchema.optional(),
  })
  .strict();

/*
 * ============================================================
 * BANNER STYLE
 * ============================================================
 */

const bannerStyleSchema = z
  .object({
    overlayColor:
      hexColorSchema.nullable().optional(),

    overlayOpacity:
      opacitySchema.nullable().optional(),

    headingColor:
      hexColorSchema.nullable().optional(),

    descriptionColor:
      hexColorSchema.nullable().optional(),

    buttonBackgroundColor:
      hexColorSchema.nullable().optional(),

    buttonTextColor:
      hexColorSchema.nullable().optional(),

    buttonBorderColor: z
      .union([
        hexColorSchema,
        z.literal('transparent'),
      ])
      .nullable()
      .optional(),
  })
  .strict();

/*
 * ============================================================
 * BUNDLE STYLE
 * ============================================================
 */

const bundleStyleSchema = z
  .object({
    cardBackgroundColor:
      hexColorSchema.nullable().optional(),

    cardBorderColor: z
      .union([
        hexColorSchema,
        z.literal('transparent'),
      ])
      .nullable()
      .optional(),

    titleColor:
      hexColorSchema.nullable().optional(),

    descriptionColor:
      hexColorSchema.nullable().optional(),

    priceColor:
      hexColorSchema.nullable().optional(),

    discountPriceColor:
      hexColorSchema.nullable().optional(),

    buttonBackgroundColor:
      hexColorSchema.nullable().optional(),

    buttonTextColor:
      hexColorSchema.nullable().optional(),
  })
  .strict();

/*
 * ============================================================
 * CATEGORY STYLE
 * ============================================================
 */

const categoryStyleSchema = z
  .object({
    cardBackgroundColor:
      hexColorSchema.nullable().optional(),

    cardBorderColor: z
      .union([
        hexColorSchema,
        z.literal('transparent'),
      ])
      .nullable()
      .optional(),

    titleColor:
      hexColorSchema.nullable().optional(),

    descriptionColor:
      hexColorSchema.nullable().optional(),

    overlayColor:
      hexColorSchema.nullable().optional(),

    overlayOpacity:
      opacitySchema.nullable().optional(),
  })
  .strict();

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
 * Unlike Category, Brand does not use an image overlay.
 * Therefore overlayColor / overlayOpacity are intentionally
 * not included here.
 * ============================================================
 */

const brandStyleSchema = z
  .object({
    cardBackgroundColor:
      hexColorSchema.nullable().optional(),

    cardBorderColor: z
      .union([
        hexColorSchema,
        z.literal('transparent'),
      ])
      .nullable()
      .optional(),

    titleColor:
      hexColorSchema.nullable().optional(),

    descriptionColor:
      hexColorSchema.nullable().optional(),

    logoBackgroundColor:
      hexColorSchema.nullable().optional(),
  })
  .strict();

/*
 * ============================================================
 * STYLE ROOT
 * ============================================================
 */

export const appearanceOverrideStylesSchema =
  z
    .object({
      product:
        productStyleSchema.optional(),

      banner:
        bannerStyleSchema.optional(),

      bundle:
        bundleStyleSchema.optional(),

      category:
        categoryStyleSchema.optional(),

      brand:
        brandStyleSchema.optional(),
    })
    .strict();

/*
 * ============================================================
 * CREATE
 * ============================================================
 */

export const appearanceOverrideCreateValidator =
  z
    .object({
      targetType:
        appearanceTargetTypeSchema,

      targetId:
        objectIdSchema,

      styles:
        appearanceOverrideStylesSchema,

      isActive:
        z.boolean().optional(),
    })
    .strict();

/*
 * ============================================================
 * UPDATE
 * ============================================================
 */

export const appearanceOverrideUpdateValidator =
  z
    .object({
      styles:
        appearanceOverrideStylesSchema.optional(),

      isActive:
        z.boolean().optional(),
    })
    .strict();

/*
 * ============================================================
 * PARAMS
 * ============================================================
 *
 * Used by:
 *
 * GET    /:targetType/:targetId
 * PATCH  /:targetType/:targetId
 * DELETE /:targetType/:targetId
 * ============================================================
 */

export const appearanceOverrideParamsValidator =
  z
    .object({
      targetType:
        appearanceTargetTypeSchema,

      targetId:
        objectIdSchema,
    })
    .strict();

/*
 * ============================================================
 * SEARCH
 * ============================================================
 *
 * Example:
 *
 * ?targetType=product&search=lipstick&limit=10
 * ============================================================
 */

export const appearanceOverrideSearchValidator =
  z
    .object({
      targetType:
        appearanceTargetTypeSchema,

      search:
        z.string().trim().optional(),

      limit:
        z.coerce
          .number()
          .int()
          .min(1)
          .max(100)
          .default(20),
    })
    .strict();

/*
 * ============================================================
 * TYPES
 * ============================================================
 */

export type AppearanceOverrideCreateInput =
  z.infer<
    typeof appearanceOverrideCreateValidator
  >;

export type AppearanceOverrideUpdateInput =
  z.infer<
    typeof appearanceOverrideUpdateValidator
  >;

/*
 * ============================================================
 * BACKWARD-COMPATIBLE VALIDATOR ALIASES
 * ============================================================
 *
 * Existing controller currently imports these names.
 *
 * Keeping aliases avoids unnecessary controller
 * breaking changes.
 * ============================================================
 */

export const
  storefrontAppearanceOverrideCreateValidator =
    appearanceOverrideCreateValidator;

export const
  storefrontAppearanceOverrideUpdateValidator =
    appearanceOverrideUpdateValidator;

export const
  storefrontAppearanceOverrideParamsValidator =
    appearanceOverrideParamsValidator;

export const
  storefrontAppearanceOverrideSearchValidator =
    appearanceOverrideSearchValidator;