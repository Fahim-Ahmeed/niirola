
export interface CategoryImage {
  mediaId: string;
  url: string;
  publicId: string;
  alt?: string;
}

export interface CategoryAppearance {
  cardBackgroundColor?: string | null;
  cardBorderColor?: string | null;
  titleColor?: string | null;
  descriptionColor?: string | null;
  overlayColor?: string | null;
  overlayOpacity?: number | null;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image: CategoryImage | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  appearance?: CategoryAppearance | null;
}
