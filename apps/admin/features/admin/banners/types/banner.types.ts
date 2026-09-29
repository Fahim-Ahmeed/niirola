
export const BANNER_PLACEMENTS = [
  "homepage_hero",
  "homepage_secondary",
  "shop",
  "category",
  "brand",
] as const;

export type BannerPlacement =
  (typeof BANNER_PLACEMENTS)[number];

export const BANNER_LINK_TYPES = [
  "product",
  "products",
  "bundle",
  "bundles",
  "category",
  "categories",
  "brand",
  "brands",
  "custom",
] as const;

export type BannerLinkType =
  (typeof BANNER_LINK_TYPES)[number];

/*
 * ============================================================
 * IMAGE
 * ============================================================
 */

export interface BannerImage {
  mediaId: string;
  url: string;
  publicId: string;
  alt?: string;
}

export interface BannerImageInput {
  mediaId: string;
  url?: string;
  publicId?: string;
  alt?: string;
}

/*
 * ============================================================
 * POPULATED REFERENCES
 * ============================================================
 */

export interface BannerProductReference {
  _id: string;
  name: string;
  slug: string;
}

export interface BannerBundleReference {
  _id: string;
  name: string;
  slug: string;
}

export interface BannerCategoryReference {
  _id: string;
  name: string;
  slug: string;
}

export interface BannerBrandReference {
  _id: string;
  name: string;
  slug: string;
}

/*
 * ============================================================
 * BANNER
 * ============================================================
 */

export interface Banner {
  _id: string;

  title: string;

  subtitle?: string;

  description?: string;

  desktopImage: BannerImage;

  mobileImage?: BannerImage | null;

  buttonText?: string;

  linkType?: BannerLinkType | null;

  product?: BannerProductReference | null;

  products?: BannerProductReference[];

  bundle?: BannerBundleReference | null;

  bundles?: BannerBundleReference[];

  category?: BannerCategoryReference | null;

  categories?: BannerCategoryReference[];

  brand?: BannerBrandReference | null;

  brands?: BannerBrandReference[];

  customUrl?: string | null;

  placement: BannerPlacement;

  sortOrder: number;

  isActive: boolean;

  startAt?: string | null;

  endAt?: string | null;

  createdAt: string;

  updatedAt: string;
}

/*
 * ============================================================
 * CREATE BANNER
 * ============================================================
 */

export interface CreateBannerInput {
  title: string;

  subtitle?: string;

  description?: string;

  desktopImage: BannerImageInput;

  mobileImage?: BannerImageInput | null;

  buttonText?: string;

  linkType?: BannerLinkType;

  product?: string;

  products?: string[];

  bundle?: string;

  bundles?: string[];

  category?: string;

  categories?: string[];

  brand?: string;

  brands?: string[];

  customUrl?: string;

  placement: BannerPlacement;

  sortOrder?: number;

  isActive?: boolean;

  startAt?: string;

  endAt?: string;
}

/*
 * ============================================================
 * UPDATE BANNER
 * ============================================================
 */

export interface UpdateBannerInput {
  title?: string;

  subtitle?: string;

  description?: string;

  desktopImage?: BannerImageInput;

  mobileImage?: BannerImageInput | null;

  buttonText?: string;

  linkType?: BannerLinkType | null;

  product?: string;

  products?: string[];

  bundle?: string;

  bundles?: string[];

  category?: string;

  categories?: string[];

  brand?: string;

  brands?: string[];

  customUrl?: string;

  placement?: BannerPlacement;

  sortOrder?: number;

  isActive?: boolean;

  startAt?: string | null;

  endAt?: string | null;
}

/*
 * ============================================================
 * ADMIN BANNER FILTERS
 * ============================================================
 */

export interface GetAdminBannersParams {
  page?: number;

  limit?: number;

  search?: string;

  placement?: BannerPlacement | "all";

  status?: "active" | "inactive" | "all";
}

/*
 * ============================================================
 * PAGINATION
 * ============================================================
 */

export interface BannerPagination {
  page: number;

  limit: number;

  total: number;

  totalPages: number;
}

/*
 * ============================================================
 * LIST RESPONSE
 * ============================================================
 */

export interface BannerListData {
  banners: Banner[];
  pagination: BannerPagination;
}

export interface BannerListResponse {
  success: boolean;
  data: BannerListData;
}

/*
 * ============================================================
 * SINGLE BANNER RESPONSE
 * ============================================================
 */

export interface BannerResponse {
  success: boolean;

  data: Banner;
}
