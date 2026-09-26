export const BANNER_PLACEMENTS = [
  'homepage_hero',
  'homepage_secondary',
  'shop',
  'category',
] as const;

export type BannerPlacement =
  (typeof BANNER_PLACEMENTS)[number];

export const BANNER_LINK_TYPES = [
  'product',
  'category',
  'brand',
  'custom',
] as const;

export type BannerLinkType =
  (typeof BANNER_LINK_TYPES)[number];

export interface BannerImage {
  mediaId: string;
  url: string;
  publicId: string;
  alt?: string;
}

export interface Banner {
  _id: string;

  title: string;
  subtitle?: string;
  description?: string;

  desktopImage: BannerImage;
  mobileImage?: BannerImage | null;

  buttonText?: string;

  linkType?: BannerLinkType | null;

  product?: string | null;
  category?: string | null;
  brand?: string | null;
  customUrl?: string | null;

  placement: BannerPlacement;

  sortOrder: number;
  isActive: boolean;

  startAt?: string | null;
  endAt?: string | null;

  createdAt: string;
  updatedAt: string;
}

export interface BannerImageInput {
  mediaId: string;
  url?: string;
  publicId?: string;
  alt?: string;
}

export interface CreateBannerInput {
  title: string;
  subtitle?: string;
  description?: string;

  desktopImage: BannerImageInput;
  mobileImage?: BannerImageInput | null;

  buttonText?: string;

  linkType?: BannerLinkType;
  product?: string;
  category?: string;
  brand?: string;
  customUrl?: string;

  placement?: BannerPlacement;

  sortOrder?: number;
  isActive?: boolean;

  startAt?: string;
  endAt?: string;
}

export interface UpdateBannerInput {
  title?: string;
  subtitle?: string;
  description?: string;

  desktopImage?: BannerImageInput;
  mobileImage?: BannerImageInput | null;

  buttonText?: string;

  linkType?: BannerLinkType | null;
  product?: string;
  category?: string;
  brand?: string;
  customUrl?: string;

  placement?: BannerPlacement;

  sortOrder?: number;
  isActive?: boolean;

  startAt?: string | null;
  endAt?: string | null;
}

export interface GetAdminBannersParams {
  page?: number;
  limit?: number;
  search?: string;
  placement?: BannerPlacement | 'all';
  status?: 'active' | 'inactive' | 'all';
}

export interface BannerPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface BannerListData {
  items: Banner[];
  pagination: BannerPagination;
}

export interface BannerListResponse {
  success: boolean;
  data: BannerListData;
}

export interface BannerResponse {
  success: boolean;
  data: Banner;
}