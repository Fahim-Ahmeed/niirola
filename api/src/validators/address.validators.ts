import { z } from 'zod';

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId');

export const createAddressValidator = z.object({
  firstName: z.string().trim().min(1, 'First name is required'),

  lastName: z.string().trim().min(1, 'Last name is required'),

  phone: z.string().trim().min(1, 'Phone number is required'),

  /**
   * Division is intentionally NOT accepted
   * from the customer frontend.
   *
   * Backend resolves the authoritative division
   * from the selected district.
   */

  district: objectIdSchema,

  parentLocation: objectIdSchema,

  /**
   * Area is required only for UPAZILA addresses.
   *
   * UPAZILA:
   *   district + parentLocation + area
   *
   * THANA:
   *   district + parentLocation
   *   area must be omitted
   *
   * The service layer enforces the actual
   * UPAZILA/THANA business rules.
   */
  area: objectIdSchema.optional(),

  addressLine: z.string().trim().min(1, 'Address is required'),

  postalCode: z.string().trim().optional(),

  label: z.enum(['Home', 'Office', 'Other']),

  isDefault: z.boolean().optional(),
});

export const updateAddressValidator = z.object({
  firstName: z.string().trim().min(1, 'First name is required').optional(),

  lastName: z.string().trim().min(1, 'Last name is required').optional(),

  phone: z.string().trim().min(1, 'Phone number is required').optional(),

  /**
   * Division is not accepted from the customer.
   * Backend derives it from district.
   */

  district: objectIdSchema.optional(),

  parentLocation: objectIdSchema.optional(),

  /**
   * For UPAZILA:
   *   area should be provided.
   *
   * For THANA:
   *   area should be omitted.
   *
   * The service layer validates this relationship.
   */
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
