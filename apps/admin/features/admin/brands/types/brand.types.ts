export interface BrandLogo {
  mediaId: string;
  url: string;
  publicId: string;
  alt?: string;
}

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  logo: BrandLogo | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminBrand extends Brand {
  totalProducts: number;
  activeProducts: number;
}

export interface CreateBrandPayload {
  name: string;
  slug: string;
  description?: string;
  logo?: {
    mediaId: string;
    alt?: string;
  };
  isActive?: boolean;
}

export interface UpdateBrandPayload {
  name?: string;
  slug?: string;
  description?: string;
  logo?: {
    mediaId: string;
    alt?: string;
  } | null;
  isActive?: boolean;
}

export type BrandStatus = 'all' | 'active' | 'inactive';

export interface GetAdminBrandsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: BrandStatus;
}

export interface BrandPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface GetAdminBrandsResponse {
  success: boolean;
  data: AdminBrand[];
  pagination: BrandPagination;
}

export interface BrandResponse {
  success: boolean;
  data: Brand;
  message?: string;
}
