import { z } from 'zod';

const environmentSchema = z.enum(['sandbox', 'production']);

const logoSchema = z
  .object({
    mediaId: z.string().optional(),
    url: z.string().trim().optional(),
    publicId: z.string().trim().optional(),
  })
  .optional();

const apiConfigSchema = z
  .object({
    baseUrl: z.string().trim().url().optional(),

    apiKey: z.string().trim().optional(),

    apiSecret: z.string().trim().optional(),

    username: z.string().trim().optional(),

    password: z.string().trim().optional(),

    clientId: z.string().trim().optional(),

    clientSecret: z.string().trim().optional(),

    accessToken: z.string().trim().optional(),

    storeId: z.string().trim().optional(),

    environment: environmentSchema.optional(),
  })
  .optional();

const settingsSchema = z.record(z.string(), z.unknown()).optional();

/* -------------------------------------------------------------------------- */
/*                                ID Validator                                */
/* -------------------------------------------------------------------------- */

export const courierProviderIdValidator = z.object({
  id: z.string().trim().min(1, 'Courier provider ID is required'),
});

/* -------------------------------------------------------------------------- */
/*                           Create Courier Provider                          */
/* -------------------------------------------------------------------------- */

export const createCourierProviderSchema = z.object({
  name: z.string().trim().min(1, 'Courier provider name is required').max(100),

  code: z.string().trim().toUpperCase().min(1, 'Courier provider code is required').max(50),

  description: z.string().trim().max(500).optional(),

  logo: logoSchema,

  supportsCOD: z.boolean().optional(),

  supportsTracking: z.boolean().optional(),

  supportsWebhook: z.boolean().optional(),

  priority: z.number().min(0, 'Priority cannot be negative').optional(),

  /**
   * Controls eligibility for AUTO shipment assignment.
   */
  autoAssignmentEnabled: z.boolean().optional(),

  /**
   * General provider availability.
   */
  isActive: z.boolean().optional(),

  apiConfig: apiConfigSchema,

  settings: settingsSchema,
});

/**
 * Controller-compatible alias.
 */
export const createCourierProviderValidator = createCourierProviderSchema;

/* -------------------------------------------------------------------------- */
/*                           Update Courier Provider                          */
/* -------------------------------------------------------------------------- */

export const updateCourierProviderSchema = z
  .object({
    name: z.string().trim().min(1, 'Courier provider name cannot be empty').max(100).optional(),

    code: z
      .string()
      .trim()
      .toUpperCase()
      .min(1, 'Courier provider code cannot be empty')
      .max(50)
      .optional(),

    description: z.string().trim().max(500).optional(),

    logo: logoSchema,

    supportsCOD: z.boolean().optional(),

    supportsTracking: z.boolean().optional(),

    supportsWebhook: z.boolean().optional(),

    priority: z.number().min(0, 'Priority cannot be negative').optional(),

    /**
     * Controls eligibility for AUTO shipment assignment.
     */
    autoAssignmentEnabled: z.boolean().optional(),

    isActive: z.boolean().optional(),

    apiConfig: apiConfigSchema,

    settings: settingsSchema,
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required for update',
  });

/**
 * Controller-compatible alias.
 */
export const updateCourierProviderValidator = updateCourierProviderSchema;

/* -------------------------------------------------------------------------- */
/*                       Toggle Courier Provider Status                      */
/* -------------------------------------------------------------------------- */

export const toggleCourierProviderStatusSchema = z.object({
  isActive: z.boolean(),
});

/**
 * Controller-compatible alias.
 */
export const toggleCourierProviderStatusValidator = toggleCourierProviderStatusSchema;

/* -------------------------------------------------------------------------- */
/*                    Update Courier Provider Credentials                     */
/* -------------------------------------------------------------------------- */


const optionalCredentialString = z
  .string()
  .trim()
  .transform((value) => (value === '' ? undefined : value))
  .optional();

export const updateCourierProviderCredentialsSchema = z.object({
  baseUrl: z.string().trim().url().optional(),

  apiKey: optionalCredentialString,

  apiSecret: optionalCredentialString,

  username: optionalCredentialString,

  password: optionalCredentialString,

  clientId: optionalCredentialString,

  clientSecret: optionalCredentialString,

  accessToken: optionalCredentialString,

  storeId: optionalCredentialString,

  environment: environmentSchema.optional(),
});


/**
 * Controller-compatible alias.
 */
export const updateCourierCredentialsValidator = updateCourierProviderCredentialsSchema;

/* -------------------------------------------------------------------------- */
/*                                  Types                                     */
/* -------------------------------------------------------------------------- */

export type CreateCourierProviderInput = z.infer<typeof createCourierProviderSchema>;

export type UpdateCourierProviderInput = z.infer<typeof updateCourierProviderSchema>;

export type ToggleCourierProviderStatusInput = z.infer<typeof toggleCourierProviderStatusSchema>;

export type UpdateCourierProviderCredentialsInput = z.infer<
  typeof updateCourierProviderCredentialsSchema
>;
