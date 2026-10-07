import { z } from 'zod';

import { InventoryTransactionType } from '../models/inventory-transaction.model';

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ObjectId');

/* -------------------------------------------------------------------------- */
/* Inventory List                                                             */
/* -------------------------------------------------------------------------- */

export const inventoryListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(20),

  search: z.string().trim().max(100).optional(),

  stockStatus: z
    .enum(['OUT_OF_STOCK', 'LOW_STOCK', 'IN_STOCK'])
    .optional(),

  isActive: z.enum(['true', 'false']).optional(),

  sortBy: z
    .enum([
      'createdAt',
      'updatedAt',
      'stockQuantity',
      'lowStockThreshold',
      'sku',
    ])
    .default('updatedAt'),

  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

/* -------------------------------------------------------------------------- */
/* Inventory History                                                          */
/* -------------------------------------------------------------------------- */

export const inventoryHistoryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(20),

  type: z
    .nativeEnum(InventoryTransactionType)
    .optional(),

  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

/* -------------------------------------------------------------------------- */
/* Restock                                                                     */
/* -------------------------------------------------------------------------- */

export const restockInventorySchema = z.object({
  quantity: z.number().int().positive(),

  reason: z
    .string()
    .trim()
    .max(500)
    .optional(),

  note: z
    .string()
    .trim()
    .max(1000)
    .optional(),
});

/* -------------------------------------------------------------------------- */
/* Adjustment                                                                  */
/* -------------------------------------------------------------------------- */

export const adjustInventorySchema = z.object({
  quantity: z
    .number()
    .int()
    .refine((value) => value !== 0, {
      message: 'Adjustment quantity cannot be zero',
    }),

  reason: z
    .string()
    .trim()
    .min(1)
    .max(500),

  note: z
    .string()
    .trim()
    .max(1000)
    .optional(),
});

/* -------------------------------------------------------------------------- */
/* Variant Params                                                             */
/* -------------------------------------------------------------------------- */

export const inventoryVariantIdSchema = z.object({
  variantId: objectIdSchema,
});