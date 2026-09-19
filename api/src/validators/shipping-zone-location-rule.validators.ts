import { z } from 'zod';

/*
 * ============================================================
 * COMMON
 * ============================================================
 */

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[a-f\d]{24}$/i, 'Invalid MongoDB ObjectId');

/*
 * ============================================================
 * LOCATION TYPE
 * ============================================================
 */

export const shippingZoneLocationTypeSchema = z.enum(['DISTRICT', 'UPAZILA', 'THANA']);

/*
 * ============================================================
 * CREATE
 * ============================================================
 */

export const createShippingZoneLocationRuleSchema = z.object({
  shippingZoneId: objectIdSchema,

  locationType: shippingZoneLocationTypeSchema,

  locationId: objectIdSchema,

  isActive: z.boolean().optional(),
});

/*
 * ============================================================
 * UPDATE
 * ============================================================
 */

export const updateShippingZoneLocationRuleSchema = z
  .object({
    shippingZoneId: objectIdSchema.optional(),

    locationType: shippingZoneLocationTypeSchema.optional(),

    locationId: objectIdSchema.optional(),

    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  });

/*
 * ============================================================
 * LIST FILTERS
 * ============================================================
 */

export const getShippingZoneLocationRulesSchema = z.object({
  shippingZoneId: objectIdSchema.optional(),

  locationType: shippingZoneLocationTypeSchema.optional(),

  includeInactive: z.boolean().optional(),
});

/*
 * ============================================================
 * RESOLVE SHIPPING ZONE
 * ============================================================
 *
 * Customer checkout sends:
 *
 * districtId
 * parentLocationId
 * parentLocationType
 *
 * The resolver itself determines whether the exact parent
 * location rule or district fallback should be used.
 * ============================================================
 */

export const resolveShippingZoneByAddressLocationSchema = z
  .object({
    districtId: objectIdSchema,

    parentLocationId: objectIdSchema.nullable().optional(),

    parentLocationType: z.enum(['UPAZILA', 'THANA']).nullable().optional(),
  })
  .superRefine((data, ctx) => {
    /*
     * Parent ID and parent type must either both exist
     * or both be absent/null.
     */

    const hasParentId = Boolean(data.parentLocationId);

    const hasParentType = Boolean(data.parentLocationType);

    if (hasParentId !== hasParentType) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,

        message: 'parentLocationId and parentLocationType must be provided together',

        path: [hasParentId ? 'parentLocationType' : 'parentLocationId'],
      });
    }
  });
/*
 * ============================================================
 * MOVE SHIPPING ZONE
 * ============================================================
 */

export const moveShippingZoneLocationRuleSchema = z.object({
  targetShippingZoneId: objectIdSchema,
});

/*
 * ============================================================
 * TOGGLE STATUS
 * ============================================================
 */

export const toggleShippingZoneLocationRuleSchema = z.object({
  isActive: z.boolean(),
});

/*
 * ============================================================
 * INFERRED TYPES
 * ============================================================
 */

export type CreateShippingZoneLocationRuleInput = z.infer<
  typeof createShippingZoneLocationRuleSchema
>;

export type UpdateShippingZoneLocationRuleInput = z.infer<
  typeof updateShippingZoneLocationRuleSchema
>;

export type GetShippingZoneLocationRulesInput = z.infer<typeof getShippingZoneLocationRulesSchema>;

export type ResolveShippingZoneByAddressLocationInput = z.infer<
  typeof resolveShippingZoneByAddressLocationSchema
>;

export type ToggleShippingZoneLocationRuleInput = z.infer<
  typeof toggleShippingZoneLocationRuleSchema
>;
