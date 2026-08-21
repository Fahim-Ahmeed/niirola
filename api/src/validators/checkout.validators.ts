import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

export const checkoutValidator = z.object({
  addressId: objectIdSchema,
});

export type CheckoutInput = z.infer<typeof checkoutValidator>;
