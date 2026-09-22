import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

export const addToWishlistValidator = z.object({
  type: z.literal('PRODUCT'),
  productId: objectIdSchema,
  variantId: objectIdSchema,
});

export type AddToWishlistInput = z.infer<typeof addToWishlistValidator>;
