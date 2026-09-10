import { z } from 'zod';

export const updateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name must not exceed 100 characters'),
  })
  .strict();

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export const removeProfileImageSchema = z.object({}).strict();
