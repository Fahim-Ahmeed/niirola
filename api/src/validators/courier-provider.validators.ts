import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

/**
 * Provider environment
 */
export const courierEnvironmentSchema = z.enum(['sandbox', 'production']);

export type CourierEnvironment = z.infer<typeof courierEnvironmentSchema>;

/**
 * API configuration
 *
 * All fields are optional because different
 * courier providers may use different
 * authentication mechanisms.
 */
export const courierApiConfigSchema = z.object({
  baseUrl: z.string().trim().url('Invalid courier API base URL').optional(),

  apiKey: z.string().trim().min(1).optional(),

  apiSecret: z.string().trim().min(1).optional(),

  username: z.string().trim().min(1).optional(),

  password: z.string().trim().min(1).optional(),

  storeId: z.string().trim().min(1).optional(),

  environment: courierEnvironmentSchema.default('sandbox'),
});

export type CourierApiConfigInput = z.infer<typeof courierApiConfigSchema>;

/**
 * Provider logo
 */
export const courierProviderLogoSchema = z.object({
  mediaId: objectIdSchema.optional(),

  url: z.string().trim().url('Invalid logo URL').optional(),

  publicId: z.string().trim().min(1).optional(),
});

export type CourierProviderLogoInput = z.infer<typeof courierProviderLogoSchema>;

/**
 * Provider settings
 *
 * Provider-specific configuration is intentionally
 * flexible because every courier may expose
 * different operational settings.
 */
export const courierProviderSettingsSchema = z.record(z.string(), z.unknown());

export type CourierProviderSettingsInput = z.infer<typeof courierProviderSettingsSchema>;

/**
 * Create Courier Provider
 */
export const createCourierProviderValidator = z.object({
  name: z.string().trim().min(1, 'Provider name is required').max(100),

  code: z
    .string()
    .trim()
    .min(1, 'Provider code is required')
    .max(50)
    .regex(
      /^[A-Za-z0-9_-]+$/,
      'Provider code can only contain letters, numbers, underscores and hyphens',
    ),

  description: z.string().trim().max(500).optional(),

  logo: courierProviderLogoSchema.optional(),

  supportsCOD: z.boolean().default(true),

  supportsTracking: z.boolean().default(true),

  supportsWebhook: z.boolean().default(false),

  priority: z
    .number()
    .int('Priority must be an integer')
    .nonnegative('Priority cannot be negative')
    .default(0),

  isActive: z.boolean().default(true),

  apiConfig: courierApiConfigSchema.optional(),

  settings: courierProviderSettingsSchema.optional(),
});

export type CreateCourierProviderInput = z.infer<typeof createCourierProviderValidator>;

/**
 * Update Courier Provider
 *
 * All fields are optional.
 */
export const updateCourierProviderValidator = z.object({
  name: z.string().trim().min(1, 'Provider name is required').max(100).optional(),

  code: z
    .string()
    .trim()
    .min(1, 'Provider code is required')
    .max(50)
    .regex(
      /^[A-Za-z0-9_-]+$/,
      'Provider code can only contain letters, numbers, underscores and hyphens',
    )
    .optional(),

  description: z.string().trim().max(500).optional(),

  logo: courierProviderLogoSchema.nullable().optional(),

  supportsCOD: z.boolean().optional(),

  supportsTracking: z.boolean().optional(),

  supportsWebhook: z.boolean().optional(),

  priority: z
    .number()
    .int('Priority must be an integer')
    .nonnegative('Priority cannot be negative')
    .optional(),

  isActive: z.boolean().optional(),

  apiConfig: courierApiConfigSchema.partial().optional(),

  settings: courierProviderSettingsSchema.optional(),
});

export type UpdateCourierProviderInput = z.infer<typeof updateCourierProviderValidator>;

/**
 * Courier Provider ID
 */
export const courierProviderIdValidator = z.object({
  id: objectIdSchema,
});

export type CourierProviderIdInput = z.infer<typeof courierProviderIdValidator>;

/**
 * Toggle Provider Status
 */
export const toggleCourierProviderStatusValidator = z.object({
  isActive: z.boolean(),
});

export type ToggleCourierProviderStatusInput = z.infer<typeof toggleCourierProviderStatusValidator>;

/**
 * Update Provider Credentials
 *
 * Kept separate from general provider update
 * so sensitive credential changes can have
 * their own endpoint and authorization policy.
 */
export const updateCourierCredentialsValidator = z.object({
  apiKey: z.string().trim().min(1).optional(),

  apiSecret: z.string().trim().min(1).optional(),

  username: z.string().trim().min(1).optional(),

  password: z.string().trim().min(1).optional(),

  storeId: z.string().trim().min(1).optional(),

  baseUrl: z.string().trim().url('Invalid courier API base URL').optional(),

  environment: courierEnvironmentSchema.optional(),
});

export type UpdateCourierCredentialsInput = z.infer<typeof updateCourierCredentialsValidator>;
