import { z } from 'zod';

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId');

export const createAddressValidator = z.object({
  firstName: z.string().trim().min(1, 'First name is required'),

  lastName: z.string().trim().min(1, 'Last name is required'),

  phone: z.string().trim().min(1, 'Phone number is required'),

  division: objectIdSchema,

  district: objectIdSchema,

  upazila: objectIdSchema,

  area: objectIdSchema,

  addressLine: z.string().trim().min(1, 'Address is required'),

  postalCode: z.string().trim().optional(),

  label: z.enum(['Home', 'Office', 'Other']),

  isDefault: z.boolean().optional(),
});

export const updateAddressValidator = z.object({
  firstName: z.string().trim().min(1, 'First name is required').optional(),

  lastName: z.string().trim().min(1, 'Last name is required').optional(),

  phone: z.string().trim().min(1, 'Phone number is required').optional(),

  division: objectIdSchema.optional(),

  district: objectIdSchema.optional(),

  upazila: objectIdSchema.optional(),

  area: objectIdSchema.optional(),

  addressLine: z.string().trim().min(1, 'Address is required').optional(),

  postalCode: z.string().trim().optional(),

  label: z.enum(['Home', 'Office', 'Other']).optional(),

  isDefault: z.boolean().optional(),
});

export const addressIdParamValidator = z.object({
  id: objectIdSchema,
});

export type CreateAddressInput = z.infer<typeof createAddressValidator>;

export type UpdateAddressInput = z.infer<typeof updateAddressValidator>;

export type AddressIdParamInput = z.infer<typeof addressIdParamValidator>;
