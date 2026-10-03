export type BrandLogo = {
  mediaId: string;
  url: string;
  publicId: string;
  alt?: string;
};
export interface BrandAppearance { cardBackgroundColor?: string | null; cardBorderColor?: string | null; titleColor?: string | null; descriptionColor?: string | null; logoBackgroundColor?: string | null; }
export type Brand = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  logo: BrandLogo | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  appearance?: BrandAppearance | null;
};