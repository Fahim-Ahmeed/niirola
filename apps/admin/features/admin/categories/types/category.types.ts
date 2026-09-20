/*
 * ============================================================
 * CATEGORY STATUS
 * ============================================================
 */

export type CategoryStatus = 'all' | 'active' | 'inactive';

/*
 * ============================================================
 * CATEGORY IMAGE
 * ============================================================
 */

export interface CategoryImage {
  mediaId: string;
  url: string;
  publicId: string;
  alt?: string;
}

/*
 * ============================================================
 * ADMIN CATEGORY
 * ============================================================
 *
 * Admin category includes product statistics.
 * ============================================================
 */

export interface AdminCategory {
  _id: string;

  name: string;

  slug: string;

  description?: string;

  image: CategoryImage | null;

  isActive: boolean;

  totalProducts: number;

  activeProducts: number;

  createdAt: string;

  updatedAt: string;
}

/*
 * ============================================================
 * CREATE CATEGORY PAYLOAD
 * ============================================================
 */

export interface CreateCategoryPayload {
  name: string;

  slug: string;

  description?: string;

  image?: {
    mediaId: string;
    alt?: string;
  };

  isActive?: boolean;
}

/*
 * ============================================================
 * UPDATE CATEGORY PAYLOAD
 * ============================================================
 */

export interface UpdateCategoryPayload {
  name?: string;

  slug?: string;

  description?: string;

  image?: {
    mediaId: string;
    alt?: string;
  } | null;

  isActive?: boolean;
}

/*
 * ============================================================
 * ADMIN CATEGORY LIST QUERY
 * ============================================================
 */

export interface GetAdminCategoriesParams {
  page?: number;

  limit?: number;

  search?: string;

  status?: CategoryStatus;
}

/*
 * ============================================================
 * CATEGORY PAGINATION
 * ============================================================
 */

export interface CategoryPagination {
  page: number;

  limit: number;

  total: number;

  totalPages: number;
}

/*
 * ============================================================
 * ADMIN CATEGORIES RESPONSE
 * ============================================================
 */

export interface GetAdminCategoriesResponse {
  success: boolean;

  data: AdminCategory[];

  pagination: CategoryPagination;
}

/*
 * ============================================================
 * CATEGORY RESPONSE
 * ============================================================
 */

export interface CategoryResponse {
  success: boolean;

  data: AdminCategory;

  message?: string;
}
