export type CategoryStatus = 'active' | 'inactive' | 'all';

export interface CategoryImage {
  mediaId: string;
  url: string;
  publicId: string;
  alt?: string;
}

export interface AdminCategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image: CategoryImage | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCategoriesResponse {
  success: boolean;
  data: AdminCategory[];
}

export interface CategoryResponse {
  success: boolean;
  message: string;
  data: AdminCategory;
}
