export type ProductStatus = 'active' | 'inactive' | 'all';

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

export interface ProductVariant {
  _id: string;
  product: string;
  sku: string;
  price: number;
  discountPrice?: number;
  stockQuantity: number;
  lowStockThreshold: number;
  attributes: Record<string, string>;
  images: ProductImage[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminProduct {
  _id: string;
  name: string;
  slug: string;
  description: string;
  brand: ProductBrand;
  category: ProductCategory;
  images: ProductImage[];
  rating: ProductRating;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminProductsResponse {
  success: boolean;
  data: AdminProduct[];
}
