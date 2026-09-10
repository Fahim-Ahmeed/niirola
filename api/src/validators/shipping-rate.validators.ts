import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

/**
 * Create Shipping Rate
 */
export const createShippingRateValidator = z
  .object({
    courierProviderId: objectIdSchema,

    shippingZoneId: objectIdSchema,

    minWeight: z.number().nonnegative('Minimum weight cannot be negative'),

    maxWeight: z.number().positive('Maximum weight must be greater than 0'),

    baseCost: z.number().nonnegative('Base cost cannot be negative'),

    additionalWeightStep: z
      .number()
      .positive('Additional weight step must be greater than 0')
      .optional(),

    additionalWeightCost: z
      .number()
      .nonnegative('Additional weight cost cannot be negative')
      .optional(),

    codFeePercent: z
      .number()
      .min(0, 'COD fee cannot be negative')
      .max(100, 'COD fee cannot exceed 100%')
      .default(0),

    isActive: z.boolean().default(true),
  })
  .superRefine((data, ctx) => {
    /**
     * Weight range validation
     */
    if (data.maxWeight <= data.minWeight) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['maxWeight'],
        message: 'Maximum weight must be greater than minimum weight',
      });
    }

    /**
     * Additional weight configuration
     *
     * Both must exist together or both must be omitted.
     */
    const hasStep = data.additionalWeightStep !== undefined;

    const hasCost = data.additionalWeightCost !== undefined;

    if (hasStep !== hasCost) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['additionalWeightStep'],
        message: 'Additional weight step and cost must be provided together',
      });
    }
  });

export type CreateShippingRateInput = z.infer<typeof createShippingRateValidator>;

/**
 * Update Shipping Rate
 *
 * All fields are optional,
 * but if weight/cost fields are supplied,
 * cross-field validation still applies.
 */
export const updateShippingRateValidator = z
  .object({
    courierProviderId: objectIdSchema.optional(),

    shippingZoneId: objectIdSchema.optional(),

    minWeight: z.number().nonnegative('Minimum weight cannot be negative').optional(),

    maxWeight: z.number().positive('Maximum weight must be greater than 0').optional(),

    baseCost: z.number().nonnegative('Base cost cannot be negative').optional(),

    additionalWeightStep: z
      .number()
      .positive('Additional weight step must be greater than 0')
      .nullable()
      .optional(),

    additionalWeightCost: z
      .number()
      .nonnegative('Additional weight cost cannot be negative')
      .nullable()
      .optional(),

    codFeePercent: z
      .number()
      .min(0, 'COD fee cannot be negative')
      .max(100, 'COD fee cannot exceed 100%')
      .optional(),

    isActive: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    /**
     * Validate weight range only when both
     * values are provided in the update request.
     */
    if (
      data.minWeight !== undefined &&
      data.maxWeight !== undefined &&
      data.maxWeight <= data.minWeight
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['maxWeight'],
        message: 'Maximum weight must be greater than minimum weight',
      });
    }

    /**
     * Validate additional weight configuration
     * when both fields are explicitly included.
     *
     * null means remove the configuration.
     */
    const hasStep = data.additionalWeightStep !== undefined;

    const hasCost = data.additionalWeightCost !== undefined;

    if (hasStep !== hasCost) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['additionalWeightStep'],
        message: 'Additional weight step and cost must be provided together',
      });
    }

    /**
     * If one is null, the other must also be null.
     */
    if ((data.additionalWeightStep === null) !== (data.additionalWeightCost === null)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['additionalWeightStep'],
        message: 'Additional weight step and cost must be cleared together',
      });
    }
  });

export type UpdateShippingRateInput = z.infer<typeof updateShippingRateValidator>;

/**
 * Shipping Rate ID
 */
export const shippingRateIdValidator = z.object({
  id: objectIdSchema,
});

export type ShippingRateIdInput = z.infer<typeof shippingRateIdValidator>;

/**
 * Calculate Shipping Rate
 *
 * Used internally by service layer when calculating
 * courier operational shipping cost.
 */
export const calculateShippingRateValidator = z.object({
  courierProviderId: objectIdSchema,

  shippingZoneId: objectIdSchema,

  weight: z.number().positive('Weight must be greater than 0'),

  paymentMethod: z.enum(['PREPAID', 'COD']),

  codAmount: z.number().nonnegative('COD amount cannot be negative').default(0),
});

export type CalculateShippingRateInput = z.infer<typeof calculateShippingRateValidator>;
