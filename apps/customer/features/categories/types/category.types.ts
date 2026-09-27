export interface CategoryImage {
  mediaId: string;
  url: string;
  publicId: string;
  alt?: string;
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
}