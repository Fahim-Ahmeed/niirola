import { z } from 'zod';

import { normalizeBdPhone } from '../utils/bd-phone';

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId');

/**
 * Bangladeshi mobile number.
 *
 * Accepts the usual input styles (+8801..., 8801..., 01..., with
 * spaces or dashes) and stores the canonical 11-digit form
 * (01XXXXXXXXX), which is what couriers require.
 */
const bdPhoneSchema = z
  .string()
  .trim()
  .min(1, 'Phone number is required')
  .transform((value, ctx) => {
    const normalized = normalizeBdPhone(value);

    if (!normalized) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Enter a valid Bangladeshi mobile number (e.g. 01712345678)',
      });

      return z.NEVER;
    }

    return normalized;
  });

const ADDRESS_LINE_MIN_LENGTH = 5;

const ADDRESS_LINE_TOO_SHORT = `Address must be at least ${ADDRESS_LINE_MIN_LENGTH} characters`;

export const createAddressValidator = z.object({
  firstName: z.string().trim().min(1, 'First name is required'),

  lastName: z.string().trim().min(1, 'Last name is required'),

  phone: bdPhoneSchema,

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

  addressLine: z.string().trim().min(ADDRESS_LINE_MIN_LENGTH, ADDRESS_LINE_TOO_SHORT),

  postalCode: z.string().trim().optional(),

  label: z.enum(['Home', 'Office', 'Other']),

  isDefault: z.boolean().optional(),
});

export const updateAddressValidator = z.object({
  firstName: z.string().trim().min(1, 'First name is required').optional(),

  lastName: z.string().trim().min(1, 'Last name is required').optional(),

  phone: bdPhoneSchema.optional(),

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

  addressLine: z.string().trim().min(ADDRESS_LINE_MIN_LENGTH, ADDRESS_LINE_TOO_SHORT).optional(),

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
