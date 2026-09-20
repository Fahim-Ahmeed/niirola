import type { ProductVariant, ProductVariantImage } from '../variants/types/product-variant.types';

/*
 * ============================================================
 * PRODUCT STATUS
 * ============================================================
 */

export type ProductStatus = 'active' | 'inactive' | 'draft' | 'all';

/*
 * ============================================================
 * PRODUCT REFERENCE
 * ============================================================
 */

export interface ProductReference {
  _id: string;
  name: string;
  slug: string;
}

/*
 * ============================================================
 * PRODUCT IMAGE
 * ============================================================
 */

export interface ProductImage {
  mediaId: string;
  url: string;
  publicId: string;
  alt?: string;
  isPrimary: boolean;
  sortOrder: number;
}

/*
 * ============================================================
 * PRODUCT RATING
 * ============================================================
 */

export interface ProductRatingSummary {
  average: number;
  count: number;
}

/*
 * ============================================================
 * ADMIN PRODUCT
 * ============================================================
 */

export interface AdminProduct {
  _id: string;

  name: string;
  slug: string;

  shortDescription?: string;
  description: string;

  brand: ProductReference;
  category: ProductReference;

  status: Exclude<ProductStatus, 'all'>;

  condition: 'new' | 'box_packed';

  videoUrl?: string;

  images: ProductImage[];

  attributes: Record<string, string>;

  initialSoldCount: number;

  rating: ProductRatingSummary;

  variants: ProductVariant[];

  createdAt: string;
  updatedAt: string;
}

/*
 * ============================================================
 * ADMIN PRODUCT LIST RESPONSE
 * ============================================================
 */

export interface AdminProductsResponse {
  success: boolean;
  message: string;
  data: AdminProduct[];
}

/*
 * ============================================================
 * RE-EXPORT
 * ============================================================
 */

export type { ProductVariantImage };
