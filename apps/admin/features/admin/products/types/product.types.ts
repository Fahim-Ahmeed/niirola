import type { ProductVariant, ProductVariantImage } from '../variants/types/product-variant.types';

export type ProductStatus = 'active' | 'inactive' | 'draft' | 'all';

export type AdminProductSortBy = 'createdAt' | 'name' | 'price' | 'stock';

export type SortOrder = 'asc' | 'desc';

export interface ProductReference {
  _id: string;
  name: string;
  slug: string;
}

export interface ProductImage {
  mediaId: string;
  url: string;
  publicId: string;
  alt?: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface ProductRatingSummary {
  average: number;
  count: number;
}

export interface ProductVariantSummary {
  total: number;
  active: number;
  inactive: number;
  totalStock: number;
  lowestPrice?: number;
  highestPrice?: number;
}

/**
 * Product list item returned by GET /product/admin.
 *
 * Full variants are intentionally not included here.
 * Variant summary is enough for the product grid.
 */
export interface AdminProductListItem {
  _id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  description: string;
  brand: ProductReference;
  categories: ProductReference[];
  status: Exclude<ProductStatus, 'all'>;
  condition: 'new' | 'box_packed';
  videoUrl?: string;
  images: ProductImage[];
  attributes: Record<string, string>;
  initialSoldCount: number;
  rating: ProductRatingSummary;

  isFeatured: boolean;
  priority: number;
  searchBoost: number;

  variantSummary: ProductVariantSummary;
  createdAt: string;
  updatedAt: string;
}

/**
 * Full product used by product details/edit screens.
 */
export interface AdminProduct extends Omit<AdminProductListItem, 'variantSummary'> {
  variants: ProductVariant[];
}
export interface UpdateProductMerchandisingPayload {
  isFeatured?: boolean;
  priority?: number;
  searchBoost?: number;
}
export interface AdminProductsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface AdminProductsData {
  products: AdminProductListItem[];
  pagination: AdminProductsPagination;
}

export interface AdminProductsResponse {
  success: boolean;
  message?: string;
  data: AdminProductsData;
}

export interface AdminProductsQuery {
  status?: ProductStatus;
  search?: string;
  sortBy?: AdminProductSortBy;
  sortOrder?: SortOrder;
  page?: number;
  limit?: number;
}

export type { ProductVariantImage };
