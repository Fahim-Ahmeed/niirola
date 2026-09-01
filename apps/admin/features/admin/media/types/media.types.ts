// apps/admin/features/admin/media/types/media.types.ts

export type MediaResourceType = 'image' | 'video';

export type MediaFolder =
  | 'niirola/products'
  | 'niirola/product-variants'
  | 'niirola/categories'
  | 'niirola/brands'
  | 'niirola/banners'
  | 'niirola/reviews'
  | 'niirola/users'
  | 'niirola/content';

export interface AdminMedia {
  _id: string;
  publicId: string;
  secureUrl: string;
  resourceType: MediaResourceType;
  format: string;
  width?: number;
  height?: number;
  bytes: number;
  folder: MediaFolder;
  altText?: string;
  uploadedBy:
    | string
    | {
        _id: string;
        name?: string;
        email?: string;
      };
  createdAt: string;
  updatedAt: string;
}

export interface MediaPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface GetMediaResponse {
  items: AdminMedia[];
  pagination: MediaPagination;
}

export interface UploadMediaPayload {
  file: File;
  folder: MediaFolder;
  altText?: string;
}

export interface UpdateMediaPayload {
  altText?: string;
}

export interface MediaListParams {
  page?: number;
  limit?: number;
  folder?: MediaFolder;
}
