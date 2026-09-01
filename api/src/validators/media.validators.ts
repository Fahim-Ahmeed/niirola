import { z } from 'zod';

export const mediaFolderSchema = z.enum([
  'niirola/products',
  'niirola/product-variants',
  'niirola/categories',
  'niirola/brands',
  'niirola/banners',
  'niirola/reviews',
  'niirola/users',
  'niirola/content',
]);

export type MediaFolderInput = z.infer<typeof mediaFolderSchema>;

export const uploadMediaValidator = z.object({
  folder: mediaFolderSchema,

  altText: z.string().trim().max(200, 'Alt text must not exceed 200 characters.').optional(),
});

export type UploadMediaInput = z.infer<typeof uploadMediaValidator>;

export const updateMediaValidator = z.object({
  altText: z.string().trim().max(200, 'Alt text must not exceed 200 characters.').optional(),
});

export type UpdateMediaInput = z.infer<typeof updateMediaValidator>;
