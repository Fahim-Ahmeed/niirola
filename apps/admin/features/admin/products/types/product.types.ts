export type ProductStatus = 'active' | 'inactive' | 'draft' | 'all';

export type ProductCondition = 'new' | 'box_packed';

export interface ProductImage {
  mediaId: string;
  url: string;
  publicId: string;
  alt?: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface ProductBrand {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
}

export interface ProductCategory {
  _id: string;
  name: string;
  slug: string;
}

export interface ProductRating {
  average: number;
  count: number;
}

export interface AdminProduct {
  _id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  description: string;
  brand: ProductBrand;
  category: ProductCategory;
  status: Exclude<ProductStatus, 'all'>;
  condition: ProductCondition;
  videoUrl?: string;
  images: ProductImage[];
  attributes: Record<string, string>;
  initialSoldCount: number;
  rating: ProductRating;
  createdAt: string;
  updatedAt: string;
}

export interface AdminProductsResponse {
  success: boolean;
  message?: string;
  data: AdminProduct[];
}
