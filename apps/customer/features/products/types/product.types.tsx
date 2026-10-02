export type ProductImage = {
  mediaId?: string;
  url: string;
  publicId?: string;
  alt?: string;
  isPrimary: boolean;
  sortOrder: number;
};

export type ProductRating = {
  average: number;
  count: number;
};

export type ProductVariant = {
  _id: string;
  product: string;
  sku: string;
  price: number;
  discountPrice?: number;
  stockQuantity: number;
  unitName?: string;
  weight?: number;
  attributes: Record<string, string>;
  images: ProductImage[];
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type ProductBrand = {
  _id: string;
  name: string;
  slug: string;
  logo?: ProductImage | null;
};

export type ProductCategory = {
  _id: string;
  name: string;
  slug: string;
};

export type Product = {
  _id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  description: string;
  brand: ProductBrand;
  categories: ProductCategory[];
  images: ProductImage[];
  rating: ProductRating;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  representativeVariant: ProductVariant;
  appearance?: ProductAppearance | null;
};

export type ProductDetails = Omit<Product, "representativeVariant"> & {
  variants: ProductVariant[];
};

export type ProductPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

export type GetProductsResponse = {
  success: boolean;
  message?: string;
  data: Product[];
  pagination?: ProductPagination;
};

export type GetProductResponse = {
  success: boolean;
  message?: string;
  data: ProductDetails;
};
export type ProductCardAppearance = {
  cardBackgroundColor?: string | null;
  cardBorderColor?: string | null;
  titleColor?: string | null;
  descriptionColor?: string | null;
  priceColor?: string | null;
  discountPriceColor?: string | null;
  badgeBackgroundColor?: string | null;
  badgeTextColor?: string | null;
  buttonBackgroundColor?: string | null;
  buttonTextColor?: string | null;
};

export type ProductDetailsAppearance = {
  backgroundColor?: string | null;
  titleColor?: string | null;
  descriptionColor?: string | null;
  priceColor?: string | null;
  discountPriceColor?: string | null;
  buttonBackgroundColor?: string | null;
  buttonTextColor?: string | null;
};

export type ProductAppearance = {
  card?: ProductCardAppearance | null;
  details?: ProductDetailsAppearance | null;
};
