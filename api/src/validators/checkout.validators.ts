import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');
const buyNowSchema = z.object({
  productId: objectIdSchema,
  variantId: objectIdSchema,
  quantity: z.number().int('Quantity must be an integer').min(1, 'Quantity must be at least 1'),
});

export const checkoutValidator = z
  .object({
    addressId: objectIdSchema,
    buyNow: buyNowSchema.optional(),
  })
  .strict();

export type CheckoutInput = z.infer<typeof checkoutValidator>;
