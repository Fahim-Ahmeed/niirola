/*
 * ============================================================
 * PRODUCT VARIANT IMAGE
 * ============================================================
 */

export interface ProductVariantImage {
  mediaId: string;
  url: string;
  publicId: string;
  alt?: string;
  isPrimary: boolean;
  sortOrder: number;
}

/*
 * ============================================================
 * PRODUCT VARIANT FORM IMAGE
 * ============================================================
 *
 * `url` and `publicId` are frontend-only fields used for
 * media preview and UI state.
 *
 * They are stripped before sending the payload to the API.
 */

export interface ProductVariantFormImage {
  mediaId: string;
  url?: string;
  publicId?: string;
  alt?: string;
  isPrimary?: boolean;
  sortOrder?: number;
}

/*
 * ============================================================
 * PRODUCT VARIANT IMAGE PAYLOAD
 * ============================================================
 *
 * Only API-supported image fields are sent to the backend.
 *
 * `url` and `publicId` are frontend-only preview fields and
 * must not be included in API payloads.
 */

export interface ProductVariantImagePayload {
  mediaId: string;
  alt?: string;
  isPrimary: boolean;
  sortOrder: number;
}

/*
 * ============================================================
 * PRODUCT VARIANT
 * ============================================================
 */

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

  /**
   * Shipping weight in grams.
   */
  weight: number;

  attributes: Record<string, string>;
  images: ProductVariantImage[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/*
 * ============================================================
 * PRODUCT CREATION VARIANT PAYLOAD
 * ============================================================
 *
 * Product ID is not available yet when creating a product.
 */

export interface ProductCreationVariantPayload {
  sku: string;
  price: number;
  discountPrice?: number;
  buyingPrice: number;
  stockQuantity: number;
  lowStockThreshold: number;
  unitName?: string;

  /**
   * Shipping weight in grams.
   */
  weight: number;

  attributes?: Record<string, string>;
  images?: ProductVariantImagePayload[];
  isActive?: boolean;
}

/*
 * ============================================================
 * PRODUCT VARIANT FORM VALUE
 * ============================================================
 *
 * Numeric fields are strings intentionally so inputs can
 * become completely empty while the user is typing.
 *
 * Image `url` and `publicId` are frontend-only preview fields.
 */

export interface ProductVariantFormValue {
  sku: string;
  price: string;
  discountPrice: string;
  buyingPrice: string;
  stockQuantity: string;
  lowStockThreshold: string;
  unitName: string;

  /**
   * Shipping weight in grams.
   *
   * Kept as string because this is a form input.
   */
  weight: string;

  attributes: Record<string, string>;
  images: ProductVariantFormImage[];
  isActive: boolean;
}

/*
 * ============================================================
 * STANDALONE PRODUCT VARIANT API PAYLOAD
 * ============================================================
 */

export interface ProductVariantPayload extends ProductCreationVariantPayload {
  product: string;
}

/*
 * Product ID is immutable and must not be sent as an
 * updatable field.
 */
export type UpdateProductVariantPayload = Partial<Omit<ProductVariantPayload, 'product'>>;
