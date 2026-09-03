export interface ProductVariantImage {
  mediaId: string;
  url: string;
  publicId: string;
  alt?: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface ProductVariant {
  _id: string;
  product: string;
  sku: string;
  price: number;
  discountPrice?: number;
  buyingPrice: number;
  stockQuantity: number;
  lowStockThreshold: number;
  unitName?: string;
  attributes: Record<string, string>;
  images: ProductVariantImage[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Used when creating a product.
 * Product ID is not available yet.
 */
export interface ProductCreationVariantPayload {
  sku: string;
  price: number;
  discountPrice?: number;
  buyingPrice: number;
  stockQuantity: number;
  lowStockThreshold: number;
  unitName?: string;
  attributes?: Record<string, string>;
  images?: {
    mediaId: string;
    alt?: string;
    isPrimary?: boolean;
    sortOrder?: number;
  }[];
  isActive?: boolean;
}

/**
 * Form-only representation.
 *
 * Numeric fields are strings intentionally.
 * This allows inputs to become completely empty
 * while the user is typing.
 */
export interface ProductVariantFormValue {
  sku: string;
  price: string;
  discountPrice: string;
  buyingPrice: string;
  stockQuantity: string;
  lowStockThreshold: string;
  unitName: string;
  attributes: Record<string, string>;
  images: {
    mediaId: string;
    alt?: string;
    isPrimary?: boolean;
    sortOrder?: number;
  }[];
  isActive: boolean;
}

/**
 * Standalone Product Variant API payload.
 */
export interface ProductVariantPayload extends ProductCreationVariantPayload {
  product: string;
}

export type UpdateProductVariantPayload = Partial<ProductVariantPayload>;
