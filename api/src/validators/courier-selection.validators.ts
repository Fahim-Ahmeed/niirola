import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

export const courierSelectionPaymentMethodSchema = z.enum(['PREPAID', 'COD']);
  export const courierSelectionAssignmentModeSchema = z.enum(['AUTO', 'MANUAL']);

export type CourierSelectionAssignmentMode = z.infer<
  typeof courierSelectionAssignmentModeSchema
>;
export type CourierSelectionPaymentMethod = z.infer<typeof courierSelectionPaymentMethodSchema>;

export const selectCourierValidator = z
  .object({
    shippingZoneId: objectIdSchema,

    weight: z.number().positive('Weight must be greater than 0'),

    paymentMethod: courierSelectionPaymentMethodSchema,

    codAmount: z.number().nonnegative('COD amount cannot be negative').default(0),
     assignmentMode: courierSelectionAssignmentModeSchema.default('MANUAL'),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod === 'COD' && data.codAmount <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['codAmount'],
        message: 'COD amount must be greater than 0',
      });
    }

    if (data.paymentMethod === 'PREPAID' && data.codAmount !== 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['codAmount'],
        message: 'COD amount must be 0 for prepaid orders',
      });
    }
  });


export type SelectCourierInput = z.infer<typeof selectCourierValidator>;
