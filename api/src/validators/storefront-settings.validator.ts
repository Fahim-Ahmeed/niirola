import { z } from 'zod';

/*
 * ============================================================
 * COMMON
 * ============================================================
 */

const hexColorSchema = z
  .string()
  .trim()
  .refine(
    (value) =>
      /^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/.test(value) ||
      value.toLowerCase() === 'transparent',
    'Invalid color format',
  );

const urlSchema = z
  .string()
  .trim()
  .min(1)
  .max(300);

const sortOrderSchema = z
  .number()
  .int()
  .min(0);

/*
 * ============================================================
 * NAVBAR
 * ============================================================
 */

const navbarItemSchema = z.object({
  _id: z.string().optional(),

  label: z
    .string()
    .trim()
    .min(1)
    .max(50),

  href: urlSchema,

  isVisible: z.boolean().default(true),

  sortOrder: sortOrderSchema.default(0),

  openInNewTab: z.boolean().default(false),
});
const navbarLogoSchema = z.object({
  mediaId: z.string().trim().min(1),
  url: z.string().trim().min(1),
  publicId: z.string().trim().min(1),
  alt: z.string().trim().max(150).optional(),
});

const navbarSettingsSchema = z.object({
  isEnabled: z.boolean().default(true),
  backgroundColor: hexColorSchema,
  textColor: hexColorSchema,
  activeTextColor: hexColorSchema,
  hoverBackgroundColor: hexColorSchema,
  borderColor: hexColorSchema,

  logo: navbarLogoSchema.nullable().optional(),
  items: z.array(navbarItemSchema).default([]),
});
/*
 * ============================================================
 * FOOTER
 * ============================================================
 */

const footerLinkSchema = z.object({
  _id: z.string().optional(),

  label: z
    .string()
    .trim()
    .min(1)
    .max(100),

  href: urlSchema,

  isVisible: z.boolean().default(true),

  sortOrder: sortOrderSchema.default(0),

  openInNewTab: z.boolean().default(false),
});

const footerColumnSchema = z.object({
  _id: z.string().optional(),

  title: z
    .string()
    .trim()
    .min(1)
    .max(100),

  isVisible: z.boolean().default(true),

  sortOrder: sortOrderSchema.default(0),

  links: z
    .array(footerLinkSchema)
    .default([]),
});

/*
 * ============================================================
 * HOMEPAGE
 * ============================================================
 */

export const HOMEPAGE_SECTION_KEYS = [
  'hero',
  'categories',
  'featured_products',
  'promo_banner',
  'best_sellers',
  'brands',
  'bundles',
  'new_arrivals',
  'newsletter',
] as const;

export type HomepageSectionKey =
  (typeof HOMEPAGE_SECTION_KEYS)[number];

const headingWeightSchema = z.enum([
  '400',
  '500',
  '600',
  '700',
  '800',
  '900',
]);

const subHeadingWeightSchema = z.enum([
  '400',
  '500',
  '600',
  '700',
  '800',
]);

const bodyWeightSchema = z.enum([
  '400',
  '500',
  '600',
  '700',
]);

const textAlignSchema = z.enum([
  'left',
  'center',
  'right',
]);

const homepageSectionContentSchema = z.object({
  heading: z
    .string()
    .trim()
    .max(150)
    .optional(),

  subHeading: z
    .string()
    .trim()
    .max(200)
    .optional(),

  description: z
    .string()
    .trim()
    .max(500)
    .optional(),
});

const homepageSectionAppearanceSchema = z.object({
  backgroundColor: hexColorSchema.optional(),

  textColor: hexColorSchema.optional(),

  headingColor: hexColorSchema.optional(),

  borderColor: hexColorSchema.optional(),

  borderWidth: z
    .number()
    .min(0)
    .max(10)
    .optional(),

  borderRadius: z
    .number()
    .min(0)
    .max(100)
    .optional(),
});

const homepageSectionTypographySchema = z.object({
  headingSize: z
    .number()
    .min(12)
    .max(100)
    .optional(),

  headingWeight: headingWeightSchema.optional(),

  headingAlign: textAlignSchema.optional(),

  subHeadingSize: z
    .number()
    .min(10)
    .max(60)
    .optional(),

  subHeadingWeight: subHeadingWeightSchema.optional(),

  bodySize: z
    .number()
    .min(10)
    .max(40)
    .optional(),

  bodyWeight: bodyWeightSchema.optional(),

  bodyAlign: textAlignSchema.optional(),

  lineHeight: z
    .number()
    .min(1)
    .max(3)
    .optional(),
});

const homepageSectionSchema = z.object({
  key: z.enum(HOMEPAGE_SECTION_KEYS),

  isVisible: z.boolean().default(true),

  sortOrder: sortOrderSchema,

  content: homepageSectionContentSchema.optional(),

  appearance: homepageSectionAppearanceSchema.optional(),

  typography: homepageSectionTypographySchema.optional(),
});

const homepageSettingsSchema = z.object({
  isEnabled: z.boolean().default(true),

  sections: z
    .array(homepageSectionSchema)
    .default([]),
});

/*
 * ============================================================
 * GENERAL
 * ============================================================
 */

const announcementBarSchema = z
  .object({
    isEnabled: z.boolean().default(false),

    message: z
      .string()
      .trim()
      .max(300)
      .optional(),

    href: urlSchema.optional(),
  })
  .superRefine((value, ctx) => {
    if (value.isEnabled && !value.message?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['message'],
        message:
          'Announcement message is required when enabled',
      });
    }
  });

const generalSettingsSchema = z.object({
  storeName: z
    .string()
    .trim()
    .min(1)
    .max(100),

  tagline: z
    .string()
    .trim()
    .max(200)
    .optional(),

  announcementBar:
    announcementBarSchema.optional(),

  isStorefrontEnabled: z
    .boolean()
    .default(true),
});
 /*
  * ============================================================
  * ORDER SETTINGS
  * ============================================================
  */

const orderSettingsSchema = z.object({
  codConfirmationMode: z.enum(['AUTO', 'MANUAL']).default('AUTO'),
});
/*
 * ============================================================
 * FOOTER SETTINGS
 * ============================================================
 */

const footerSettingsSchema = z.object({
  isEnabled: z.boolean().default(true),

  columns: z
    .array(footerColumnSchema)
    .default([]),

  copyrightText: z
    .string()
    .trim()
    .max(300)
    .optional(),
});

/*
 * ============================================================
 * COMPONENT DEFAULTS
 * ============================================================
 */

const productComponentDefaultSchema = z.object({
  cardBackgroundColor:
    hexColorSchema.optional(),

  cardBorderColor:
    hexColorSchema.optional(),

  titleColor:
    hexColorSchema.optional(),

  descriptionColor:
    hexColorSchema.optional(),

  priceColor:
    hexColorSchema.optional(),

  discountPriceColor:
    hexColorSchema.optional(),

  badgeBackgroundColor:
    hexColorSchema.optional(),

  badgeTextColor:
    hexColorSchema.optional(),

  buttonBackgroundColor:
    hexColorSchema.optional(),

  buttonTextColor:
    hexColorSchema.optional(),
});

const bannerComponentDefaultSchema = z.object({
  overlayColor:
    hexColorSchema.optional(),

  overlayOpacity: z
    .number()
    .min(0)
    .max(1)
    .optional(),

  headingColor:
    hexColorSchema.optional(),

  descriptionColor:
    hexColorSchema.optional(),

  buttonBackgroundColor:
    hexColorSchema.optional(),

  buttonTextColor:
    hexColorSchema.optional(),

  buttonBorderColor:
    hexColorSchema.optional(),
});

const bundleComponentDefaultSchema = z.object({
  cardBackgroundColor:
    hexColorSchema.optional(),

  cardBorderColor:
    hexColorSchema.optional(),

  titleColor:
    hexColorSchema.optional(),

  descriptionColor:
    hexColorSchema.optional(),

  priceColor:
    hexColorSchema.optional(),

  discountPriceColor:
    hexColorSchema.optional(),

  buttonBackgroundColor:
    hexColorSchema.optional(),

  buttonTextColor:
    hexColorSchema.optional(),
});

const categoryComponentDefaultSchema = z.object({
  cardBackgroundColor:
    hexColorSchema.optional(),

  cardBorderColor:
    hexColorSchema.optional(),

  titleColor:
    hexColorSchema.optional(),

  descriptionColor:
    hexColorSchema.optional(),

  overlayColor:
    hexColorSchema.optional(),

  overlayOpacity: z
    .number()
    .min(0)
    .max(1)
    .optional(),
});

/*
 * ============================================================
 * THEME
 * ============================================================
 */

const componentDefaultsSchema = z.object({
  product:
    productComponentDefaultSchema.optional(),

  banner:
    bannerComponentDefaultSchema.optional(),

  bundle:
    bundleComponentDefaultSchema.optional(),

  category:
    categoryComponentDefaultSchema.optional(),
});

const themeSettingsSchema = z.object({
  primaryColor: hexColorSchema,

  secondaryColor: hexColorSchema,

  accentColor: hexColorSchema,

  backgroundColor: hexColorSchema,

  textColor: hexColorSchema,

  buttonColor: hexColorSchema,

  componentDefaults:
    componentDefaultsSchema.optional(),
});

const faviconSchema = z.object({
  mediaId: z.string().trim().min(1),
  url: z.string().trim().min(1),
  publicId: z.string().trim().min(1),
});
/*
 * ============================================================
 * WHATSAPP
 * ============================================================
 */

const whatsappPositionSchema = z.enum([
  'bottom-left',
  'bottom-right',
]);

const whatsappSettingsSchema = z
  .object({
    isEnabled: z.boolean().default(true),

    phoneNumber: z
      .string()
      .trim()
      .max(20)
      .optional(),

    defaultLabel: z
      .string()
      .trim()
      .min(1)
      .max(50)
      .default('Chat with us'),

    defaultMessage: z
      .string()
      .trim()
      .max(500)
      .default('Hi, I need some help.'),

    position: whatsappPositionSchema.default(
      'bottom-left',
    ),
  })
  .superRefine((value, ctx) => {
    if (value.isEnabled && !value.phoneNumber?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['phoneNumber'],
        message:
          'WhatsApp number is required when WhatsApp is enabled',
      });
    }
  });
/*
 * ============================================================
 * CREATE
 * ============================================================
 */

export const storefrontSettingsCreateValidator =
  z.object({
    general: generalSettingsSchema,

    orderSettings: orderSettingsSchema,

    navbar: navbarSettingsSchema,
    whatsapp: whatsappSettingsSchema.optional(),
    favicon: faviconSchema.nullable().optional(),
    homepage: homepageSettingsSchema,

    footer: footerSettingsSchema,

    theme: themeSettingsSchema,
  });
/*
 * ============================================================
 * UPDATE
 * ============================================================
 */

export const storefrontSettingsUpdateValidator =
  storefrontSettingsCreateValidator.partial();

/*
 * ============================================================
 * TYPES
 * ============================================================
 */

export type StorefrontSettingsCreateInput =
  z.infer<
    typeof storefrontSettingsCreateValidator
  >;

export type StorefrontSettingsUpdateInput =
  z.infer<
    typeof storefrontSettingsUpdateValidator
  >;