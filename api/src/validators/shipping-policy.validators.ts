import { z } from 'zod';

/* -------------------------------------------------------------------------- */
/*                         Shipping Policy Types                              */
/* -------------------------------------------------------------------------- */

export const shippingThresholdBasedOnSchema = z.enum(['SUBTOTAL', 'DISCOUNTED_SUBTOTAL']);

export type ShippingThresholdBasedOn = z.infer<typeof shippingThresholdBasedOnSchema>;

/* -------------------------------------------------------------------------- */
/*                           COD Advance Policy                               */
/* -------------------------------------------------------------------------- */

export const codAdvanceTypeSchema = z.enum(['FIXED', 'PERCENTAGE']);

export type CodAdvanceType = z.infer<typeof codAdvanceTypeSchema>;

export const codAdvanceShippingZoneSchema = z.enum([
  'INSIDE_DHAKA',
  'DHAKA_SUBURBAN',
  'OUTSIDE_DHAKA',
]);

export type CodAdvanceShippingZone = z.infer<typeof codAdvanceShippingZoneSchema>;

const codAdvanceSchema = z
  .object({
    enabled: z.boolean(),

    shippingZones: z.array(codAdvanceShippingZoneSchema),

    type: codAdvanceTypeSchema,

    value: z.number().nonnegative('COD advance value cannot be negative'),
  })
  .superRefine((data, ctx) => {
    /*
     * ----------------------------------------------------------------------
     * Disabled
     * ----------------------------------------------------------------------
     *
     * When COD advance is disabled, zones/value do not need to be configured.
     * ----------------------------------------------------------------------
     */

    if (!data.enabled) {
      return;
    }

    /*
     * ----------------------------------------------------------------------
     * Enabled policy must target at least one shipping zone.
     * ----------------------------------------------------------------------
     */

    if (data.shippingZones.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['shippingZones'],
        message: 'At least one shipping zone is required when COD advance is enabled',
      });
    }

    /*
     * ----------------------------------------------------------------------
     * Enabled policy requires a positive advance value.
     * ----------------------------------------------------------------------
     */

    if (data.value <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['value'],
        message: 'COD advance value must be greater than 0 when enabled',
      });
    }

    /*
     * ----------------------------------------------------------------------
     * Percentage must be below 100%.
     * ----------------------------------------------------------------------
     */

    if (data.type === 'PERCENTAGE' && data.value >= 100) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['value'],
        message: 'COD advance percentage must be less than 100%',
      });
    }
  });

/* -------------------------------------------------------------------------- */
/*                         Free Delivery Policy                               */
/* -------------------------------------------------------------------------- */

const freeDeliverySchema = z.object({
  enabled: z.boolean(),

  thresholdAmount: z.number().nonnegative('Free delivery threshold cannot be negative'),

  thresholdBasedOn: shippingThresholdBasedOnSchema,
});

/* -------------------------------------------------------------------------- */
/*                        Create Shipping Policy                              */
/* -------------------------------------------------------------------------- */
/*
 * New policies are created as INACTIVE by default.
 *
 * Activation is intentionally handled through the dedicated status endpoint
 * so that the service layer can safely deactivate the current active policy
 * before activating another one.
 */

export const createShippingPolicyValidator = z.object({
  name: z.string().trim().min(1).max(100),

  freeDelivery: freeDeliverySchema,

  codAdvance: codAdvanceSchema,
});

export type CreateShippingPolicyInput = z.infer<typeof createShippingPolicyValidator>;

/* -------------------------------------------------------------------------- */
/*                         Update Shipping Policy                             */
/* -------------------------------------------------------------------------- */
/*
 * isActive is intentionally NOT included here.
 *
 * Policy activation/deactivation has separate business logic and therefore
 * uses the dedicated status endpoint.
 */

export const updateShippingPolicyValidator = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),

    freeDelivery: freeDeliverySchema.optional(),

    codAdvance: codAdvanceSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  });

export type UpdateShippingPolicyInput = z.infer<typeof updateShippingPolicyValidator>;

/* -------------------------------------------------------------------------- */
/*                        Shipping Policy Status                              */
/* -------------------------------------------------------------------------- */

export const updateShippingPolicyStatusValidator = z.object({
  isActive: z.boolean(),
});

export type UpdateShippingPolicyStatusInput = z.infer<typeof updateShippingPolicyStatusValidator>;
