import { z } from 'zod';

export const refundOrderPaymentValidator = z.object({
  note: z.string().trim().max(500).optional(),
  resolution: z.enum(['RETRY', 'MARK_REFUNDED']).optional(),
});

export type RefundOrderPaymentBody = z.infer<typeof refundOrderPaymentValidator>;
