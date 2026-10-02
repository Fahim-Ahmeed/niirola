
import type { Product } from "@/features/products/types/product.types";
import type { Bundle } from "@/features/bundles/types/bundle.types";
import type { Category } from "@/features/categories/types/category.types";
import type { Brand } from "@/features/brands/types/brand.types";

export const BANNER_PLACEMENTS = [
  "homepage_hero",
  "homepage_secondary",
  "shop",
  "category",
  "brand",
] as const;

export type BannerPlacement =
  (typeof BANNER_PLACEMENTS)[number];

export type BannerLinkType =
  | "product"
  | "products"
  | "bundle"
  | "bundles"
  | "category"
  | "categories"
  | "brand"
  | "brands"
  | "custom";

export interface BannerImage {
  mediaId: string;
  url: string;
  publicId: string;
  alt?: string;
}

/*
 * Singular banner references
 *
 * These are intentionally lightweight because
 * singular links only need the target slug.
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
export interface BannerAppearance {
  overlayColor?: string | null;
  overlayOpacity?: number | null;

  headingColor?: string | null;
  descriptionColor?: string | null;

  buttonBackgroundColor?: string | null;
  buttonTextColor?: string | null;
  buttonBorderColor?: string | null;
}
export interface CustomerBanner {
  _id: string;
  slug: string;
  title: string;
  subtitle?: string;
  description?: string;

  desktopImage: BannerImage;
  mobileImage?: BannerImage | null;

  buttonText?: string;

  linkType?: BannerLinkType | null;

  /*
   * Singular references
   */

  product?: BannerProductReference | null;
  bundle?: BannerBundleReference | null;
  category?: BannerCategoryReference | null;
  brand?: BannerBrandReference | null;

  /*
   * Full collection data
   *
   * Backend hydrates these when the banner
   * linkType is a plural collection type.
   */

  products?: Product[];
  bundles?: Bundle[];
  categories?: Category[];
  brands?: Brand[];

  customUrl?: string | null;

  placement: BannerPlacement;
  sortOrder: number;
  isActive: boolean;

  startAt?: string | null;
  endAt?: string | null;

  createdAt: string;
  updatedAt: string;
  appearance?: BannerAppearance | null;
}

export interface GetBannersResponse {
  success: boolean;
  message?: string;
  data: CustomerBanner[];
}

export interface GetBannerBySlugResponse {
  success: boolean;
  message?: string;
  data: CustomerBanner;
}
