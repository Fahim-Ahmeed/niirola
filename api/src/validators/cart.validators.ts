import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

export const addToCartValidator = z.object({
  productId: objectIdSchema,

  variantId: objectIdSchema,

  quantity: z.number().int('Quantity must be an integer').min(1, 'Quantity must be at least 1'),
});

export const updateCartItemValidator = z.object({
  quantity: z.number().int('Quantity must be an integer').min(1, 'Quantity must be at least 1'),
});

export type AddToCartInput = z.infer<typeof addToCartValidator>;

export type UpdateCartItemInput = z.infer<typeof updateCartItemValidator>;
