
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
  | "category"
  | "brand"
  | "custom";

export interface BannerImage {
  mediaId: string;
  url: string;
  publicId: string;
  alt?: string;
}

export interface BannerProductReference {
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

export interface CustomerBanner {
  _id: string;

  title: string;
  subtitle?: string;
  description?: string;

  desktopImage: BannerImage;
  mobileImage?: BannerImage | null;

  buttonText?: string;

  linkType?: BannerLinkType | null;

  product?: BannerProductReference | null;
  category?: BannerCategoryReference | null;
  brand?: BannerBrandReference | null;

  customUrl?: string | null;

  placement: BannerPlacement;

  sortOrder: number;
  isActive: boolean;

  startAt?: string | null;
  endAt?: string | null;

  createdAt: string;
  updatedAt: string;
}

export interface GetBannersResponse {
  success: boolean;
  message?: string;
  data: CustomerBanner[];
}

