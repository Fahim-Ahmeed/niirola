import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

/*
 * Initiate Payment
 */
export const initiatePaymentValidator = z.object({
  orderId: objectIdSchema,
});

/*
 * Verify Payment
 */
export const verifyPaymentValidator = z.object({
  paymentId: objectIdSchema,
});

export type InitiatePaymentInput = z.infer<typeof initiatePaymentValidator>;

export type VerifyPaymentInput = z.infer<typeof verifyPaymentValidator>;
export const transactionIdValidator = z.object({
  transactionId: z.string().min(1, 'Transaction ID is required'),
});

export type TransactionIdInput = z.infer<typeof transactionIdValidator>;
