export type MediaResourceType = 'image' | 'video';

export interface MediaFolder {
  id: string;
  name: string;
  slug: string;
  cloudinaryPath: string;
  description?: string;
  isSystem: boolean;
  isActive: boolean;
}

export interface MediaUploader {
  _id: string;
  name?: string;
  email?: string;
}
export interface MediaUsageSummary {
  isUsed: boolean;
  usageCount: number;
}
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

  uploadedBy: string | MediaUploader;

  createdAt: string;

  updatedAt: string;

  usageCount?: number;

  isUsed?: boolean;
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

export interface MediaListParams {
  page?: number;
  limit?: number;
  folderId?: string;
  search?: string;
  usage?: MediaUsageFilter;
  sort?: MediaSortOption;
}

export interface UploadMediaPayload {
  file: File;
  folderId: string;
  altText?: string;
}

export interface UpdateMediaPayload {
  altText?: string;
}

export interface MoveMediaPayload {
  folderId: string;
}

export interface MediaUsageItem {
  id: string;
  name: string;
}

export interface MediaUsage {
  products: MediaUsageItem[];
  productVariants: MediaUsageItem[];
  bundles: MediaUsageItem[];
  categories: MediaUsageItem[];
  brands: MediaUsageItem[];
  banners: MediaUsageItem[];
  reviews: MediaUsageItem[];
  users: MediaUsageItem[];
}

export interface MediaUsageResponse {
  mediaId: string;
  isUsed: boolean;
  usage: MediaUsage;
}

export type MediaViewMode = 'grid' | 'compact' | 'list' | 'preview';

export type MediaUsageFilter = 'all' | 'used' | 'unused';

export type MediaSortOption =
  'newest' | 'oldest' | 'name-asc' | 'name-desc' | 'size-small' | 'size-large';
