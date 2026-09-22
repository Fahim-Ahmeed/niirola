import { z } from 'zod';

const mediaIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid media ID.');

const mediaFolderIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid media folder ID.');

/*
 * ============================================================
 * UPLOAD MEDIA
 * ============================================================
 */

export const uploadMediaValidator = z.object({
  folderId: mediaFolderIdSchema,

  altText: z.string().trim().max(200, 'Alt text must not exceed 200 characters.').optional(),
});

export type UploadMediaInput = z.infer<typeof uploadMediaValidator>;

/*
 * ============================================================
 * UPDATE MEDIA
 * ============================================================
 */

export const updateMediaValidator = z.object({
  altText: z.string().trim().max(200, 'Alt text must not exceed 200 characters.').optional(),
});

export type UpdateMediaInput = z.infer<typeof updateMediaValidator>;

/*
 * ============================================================
 * MOVE MEDIA
 * ============================================================
 */

export const moveMediaValidator = z.object({
  folderId: mediaFolderIdSchema,
});

export type MoveMediaInput = z.infer<typeof moveMediaValidator>;

/*
 * ============================================================
 * MEDIA ID PARAM
 * ============================================================
 */

export const mediaIdParamValidator = z.object({
  id: mediaIdSchema,
});

export type MediaIdParamInput = z.infer<typeof mediaIdParamValidator>;

/*
 * ============================================================
 * GET MEDIA QUERY
 * ============================================================
 */

export const mediaUsageSchema = z.enum(['all', 'used', 'unused']);

export const mediaSortSchema = z.enum([
  'newest',
  'oldest',
  'name-asc',
  'name-desc',
  'size-small',
  'size-large',
]);

export const getMediaQueryValidator = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(20),

  folderId: mediaFolderIdSchema.optional(),

  search: z.string().trim().max(100, 'Search must not exceed 100 characters.').optional(),

  usage: mediaUsageSchema.default('all'),

  sort: mediaSortSchema.default('newest'),

  includeUsageSummary: z.coerce.boolean().default(false),
});

export type GetMediaQueryInput = z.infer<typeof getMediaQueryValidator>;
