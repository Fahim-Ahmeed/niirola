import { z } from 'zod';

/*
 * ============================================================
 * BRAND LOGO VALIDATOR
 * ============================================================
 *
 * Client only provides the Media Library ID and optional
 * accessibility text.
 *
 * Backend resolves:
 * - secureUrl
 * - publicId
 * - media metadata
 *
 * from the Media document.
 * ============================================================
 */
const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId');
const brandLogoSchema = z.object({
  mediaId: z.string().trim().min(1, 'Brand logo media ID is required'),

  alt: z.string().trim().max(200, 'Logo alt text must not exceed 200 characters').optional(),
});

/*
 * ============================================================
 * CREATE BRAND
 * ============================================================
 */

export const createBrandValidator = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Brand name must be at least 2 characters')
    .max(100, 'Brand name must not exceed 100 characters'),

  slug: z
    .string()
    .trim()
    .min(2, 'Slug must be at least 2 characters')
    .max(120, 'Slug must not exceed 120 characters')
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      'Slug must contain only lowercase letters, numbers, and hyphens',
    ),

  description: z
    .string()
    .trim()
    .max(500, 'Brand description must not exceed 500 characters')
    .optional(),

  /*
   * Logo is optional.
   *
   * Example:
   *
   * {
   *   mediaId: "66...",
   *   alt: "Maybelline logo"
   * }
   */

  logo: brandLogoSchema.optional(),

  isActive: z.boolean().default(true),
});

/*
 * ============================================================
 * UPDATE BRAND
 * ============================================================
 *
 * undefined -> field is not being changed
 * null      -> explicitly remove logo
 * object    -> add / replace logo
 * ============================================================
 */

export const updateBrandValidator = createBrandValidator.partial().extend({
  logo: brandLogoSchema.nullable().optional(),
});

/*
 * ============================================================
 * TYPES
 * ============================================================
 */

export type CreateBrandInput = z.infer<typeof createBrandValidator>;

export type UpdateBrandInput = z.infer<typeof updateBrandValidator>;
export const reorderBrandValidator = z.object({
  orderedIds: z
    .array(objectIdSchema)
    .min(1, 'At least one brand ID is required')
    .refine(
      (ids) => new Set(ids).size === ids.length,
      'Duplicate brand IDs are not allowed',
    ),
});

export type ReorderBrandInput = z.infer<
  typeof reorderBrandValidator
>;