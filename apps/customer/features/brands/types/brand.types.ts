export type BrandLogo = {
  mediaId: string;
  url: string;
  publicId: string;
  alt?: string;
};

export type Brand = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  logo: BrandLogo | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};