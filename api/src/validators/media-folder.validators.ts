import { z } from 'zod';

const slugSchema = z
  .string()
  .trim()
  .min(2, 'Folder slug must be at least 2 characters.')
  .max(100, 'Folder slug must not exceed 100 characters.')
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'Folder slug can only contain lowercase letters, numbers, and hyphens.',
  );

const folderIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid media folder ID.');

export const createMediaFolderValidator = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Folder name must be at least 2 characters.')
    .max(100, 'Folder name must not exceed 100 characters.'),

  slug: slugSchema.optional(),

  description: z
    .string()
    .trim()
    .max(300, 'Folder description must not exceed 300 characters.')
    .optional(),
});

export type CreateMediaFolderInput = z.infer<typeof createMediaFolderValidator>;

export const updateMediaFolderValidator = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Folder name must be at least 2 characters.')
    .max(100, 'Folder name must not exceed 100 characters.')
    .optional(),

  slug: slugSchema.optional(),

  description: z
    .string()
    .trim()
    .max(300, 'Folder description must not exceed 300 characters.')
    .optional(),
});

export type UpdateMediaFolderInput = z.infer<typeof updateMediaFolderValidator>;

export const mediaFolderIdParamValidator = z.object({
  id: folderIdSchema,
});

export type MediaFolderIdParamInput = z.infer<typeof mediaFolderIdParamValidator>;
