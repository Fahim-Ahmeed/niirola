
import { z } from 'zod';

const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/, 'Invalid color format');

const urlSchema = z
  .string()
  .trim()
  .min(1)
  .max(300);

const sortOrderSchema = z
  .number()
  .int()
  .min(0);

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

const homepageSectionSchema = z.object({
  key: z.enum(HOMEPAGE_SECTION_KEYS),

  isVisible: z.boolean().default(true),

  sortOrder: sortOrderSchema,
});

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
        message: 'Announcement message is required when enabled',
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

  announcementBar: announcementBarSchema.optional(),

  isStorefrontEnabled: z
    .boolean()
    .default(true),
});

const navbarSettingsSchema = z.object({
  isEnabled: z.boolean().default(true),

  items: z
    .array(navbarItemSchema)
    .default([]),
});

const homepageSettingsSchema = z.object({
  isEnabled: z.boolean().default(true),

  sections: z
    .array(homepageSectionSchema)
    .default([]),
});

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

const themeSettingsSchema = z.object({
  primaryColor: hexColorSchema,

  secondaryColor: hexColorSchema,

  accentColor: hexColorSchema,

  backgroundColor: hexColorSchema,

  textColor: hexColorSchema,

  buttonColor: hexColorSchema,
});

export const storefrontSettingsCreateValidator = z.object({
  general: generalSettingsSchema,

  navbar: navbarSettingsSchema,

  homepage: homepageSettingsSchema,

  footer: footerSettingsSchema,

  theme: themeSettingsSchema,
});

export const storefrontSettingsUpdateValidator =
  storefrontSettingsCreateValidator.partial();

export type StorefrontSettingsCreateInput = z.infer<
  typeof storefrontSettingsCreateValidator
>;

export type StorefrontSettingsUpdateInput = z.infer<
  typeof storefrontSettingsUpdateValidator
>;

