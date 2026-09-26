/*
 * ============================================================
 * BUNDLE STATUS
 * ============================================================
 */

export type BundleStatus = 'active' | 'inactive' | 'draft';

/*
 * ============================================================
 * BUNDLE IMAGE
 * ============================================================
 */

export interface BundleImage {
  mediaId: string;
  url: string;
  publicId: string;
  alt?: string;
  isPrimary: boolean;
  sortOrder: number;
}

/*
 * ============================================================
 * BUNDLE ITEM
 * ============================================================
 *
 * Admin/API response item.
 *
 * productVariant may be populated by backend.
 * ============================================================
 */

export interface BundleItem {
  productVariant: string | BundleProductVariant;
  quantity: number;
}

/*
 * ============================================================
 * PRODUCT REFERENCE
 * ============================================================
 */

export interface BundleProductReference {
  _id: string;
  name: string;
  slug: string;
  images?: BundleImage[];
  status?: 'active' | 'inactive' | 'draft';
}

/*
 * ============================================================
 * PRODUCT VARIANT
 * ============================================================
 */

export interface BundleProductVariant {
  _id: string;
  product:
    | string
    | BundleProductReference;
  sku: string;
  price: number;
  discountPrice?: number;
  stockQuantity: number;
  lowStockThreshold: number;
  unitName?: string;
  weight: number;
  attributes: Record<string, string>;
  isActive: boolean;
}

/*
 * ============================================================
 * BUNDLE
 * ============================================================
 */

export interface AdminBundle {
  _id: string;

  name: string;

  slug: string;

  sku: string;

  description?: string;

  images: BundleImage[];

  items: BundleItem[];

  /*
   * Server calculated from ProductVariant.price × quantity.
   */
  regularPrice: number;

  /*
   * Admin controlled selling price.
   */
  sellingPrice: number;

  status: BundleStatus;

  startAt?: string;

  endAt?: string;

  createdAt: string;

  updatedAt: string;
}

/*
 * ============================================================
 * BUNDLE LIST RESPONSE
 * ============================================================
 */

export interface AdminBundlesPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminBundlesData {
  bundles: AdminBundle[];

  pagination: AdminBundlesPagination;
}

export interface AdminBundlesResponse {
  success: boolean;
  message?: string;
  data: AdminBundlesData;
}

/*
 * ============================================================
 * BUNDLE RESPONSE
 * ============================================================
 */

export interface AdminBundleResponse {
  success: boolean;
  message: string;
  data: AdminBundle;
}

/*
 * ============================================================
 * CREATE BUNDLE ITEM
 * ============================================================
 */

export interface CreateBundleItemPayload {
  productVariantId: string;
  quantity: number;
}

/*
 * ============================================================
 * BUNDLE IMAGE PAYLOAD
 * ============================================================
 */

export interface BundleImagePayload {
  mediaId: string;
  url: string;
  publicId: string;
  alt?: string;
  isPrimary?: boolean;
  sortOrder?: number;
}

/*
 * ============================================================
 * CREATE BUNDLE
 * ============================================================
 *
 * regularPrice is intentionally excluded.
 *
 * Backend calculates it from current variant prices.
 * ============================================================
 */

export interface CreateBundlePayload {
  name: string;

  slug: string;

  sku: string;

  description?: string;

  images?: BundleImagePayload[];

  items: CreateBundleItemPayload[];

  sellingPrice: number;

  status?: BundleStatus;

  startAt?: string;

  endAt?: string;
}

/*
 * ============================================================
 * UPDATE BUNDLE
 * ============================================================
 *
 * All fields are optional because backend supports
 * partial updates.
 *
 * regularPrice is intentionally excluded.
 * ============================================================
 */

export type UpdateBundlePayload = Partial<
  Omit<CreateBundlePayload, 'status'>
>;

/*
 * ============================================================
 * BUNDLE QUERY
 * ============================================================
 */

export type BundleSortOrder = 'asc' | 'desc';

export interface AdminBundlesQuery {
  page?: number;

  limit?: number;

  status?: BundleStatus;

  search?: string;
}

/*
 * ============================================================
 * BUNDLE AVAILABILITY
 * ============================================================
 */

export interface BundleLimitingVariant {
  variantId: string;

  sku: string;

  stockQuantity: number;

  requiredQuantity: number;
}

export interface BundleAvailability {
  bundleId: string;

  availableQuantity: number;

  isAvailable: boolean;

  limitingVariant: BundleLimitingVariant | null;
}

export interface BundleAvailabilityResponse {
  success: boolean;

  message?: string;

  data: BundleAvailability;
}