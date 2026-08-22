export type ProductImage = {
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
  logo?: string;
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
  description: string;
  brand: ProductBrand;
  category: ProductCategory;
  images: ProductImage[];
  rating: ProductRating;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  representativeVariant: ProductVariant;
};

export type ProductDetails = Omit<Product, "representativeVariant"> & {
  variants: ProductVariant[];
};

export type GetProductsResponse = {
  success: boolean;
  data: Product[];
};

export type GetProductResponse = {
  success: boolean;
  data: ProductDetails;
};
