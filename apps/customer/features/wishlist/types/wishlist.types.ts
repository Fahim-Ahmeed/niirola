import type {
  ProductBrand,
  ProductCategory,
  ProductImage,
} from "@/features/products/types/product.types";

export type WishlistProduct = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  brand: ProductBrand;
  category: ProductCategory;
  images: ProductImage[];
  isActive: boolean;
};

export type Wishlist = {
  _id?: string;
  user: string;
  products: WishlistProduct[];
  createdAt?: string;
  updatedAt?: string;
};

export type GetWishlistResponse = {
  success: boolean;
  data: Wishlist;
};

export type AddToWishlistPayload = {
  productId: string;
};

export type AddToWishlistResponse = {
  success: boolean;
  message: string;
  data: Wishlist;
};

export type RemoveFromWishlistResponse = {
  success: boolean;
  message: string;
  data: Wishlist;
};

export type ClearWishlistResponse = {
  success: boolean;
  message: string;
  data: Wishlist;
};
