import { z } from 'zod';

export const createAddressValidator = z.object({
  firstName: z.string().trim().min(1, 'First name is required'),

  lastName: z.string().trim().min(1, 'Last name is required'),

  phone: z.string().trim().min(1, 'Phone number is required'),

  division: z.string().trim().min(1, 'Division is required'),

  district: z.string().trim().min(1, 'District is required'),

  area: z.string().trim().min(1, 'Area is required'),

  addressLine: z.string().trim().min(1, 'Address is required'),

  postalCode: z.string().trim().optional(),

  label: z.enum(['Home', 'Office', 'Other']),

  isDefault: z.boolean().optional(),
});

export const updateAddressValidator = z.object({
  firstName: z.string().trim().min(1, 'First name is required').optional(),

  lastName: z.string().trim().min(1, 'Last name is required').optional(),

  phone: z.string().trim().min(1, 'Phone number is required').optional(),

  division: z.string().trim().min(1, 'Division is required').optional(),

  district: z.string().trim().min(1, 'District is required').optional(),

  area: z.string().trim().min(1, 'Area is required').optional(),

  addressLine: z.string().trim().min(1, 'Address is required').optional(),

  postalCode: z.string().trim().optional(),

  label: z.enum(['Home', 'Office', 'Other']).optional(),

  isDefault: z.boolean().optional(),
});

export type CreateAddressInput = z.infer<typeof createAddressValidator>;

export type UpdateAddressInput = z.infer<typeof updateAddressValidator>;
