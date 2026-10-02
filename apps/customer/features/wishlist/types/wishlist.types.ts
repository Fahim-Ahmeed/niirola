import type {
  ProductBrand,
  ProductCategory,
  ProductImage,
} from "@/features/products/types/product.types";

/*
 * ==========================================
 * WISHLIST PRODUCT
 * ==========================================
 */

export type WishlistProduct = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  brand: ProductBrand;
  categories: ProductCategory[];
  images: ProductImage[];
  status: string;
};

/*
 * ==========================================
 * WISHLIST VARIANT
 * ==========================================
 *
 * Matches the fields populated by the backend
 * wishlist service.
 */

export type WishlistVariant = {
  _id: string;
  sku: string;
  price: number;
  discountPrice?: number;
  stockQuantity: number;
  attributes?: Record<string, string | number | boolean>;
  images?: ProductImage[];
  isActive: boolean;
  product: string;
};

/*
 * ==========================================
 * WISHLIST ITEM
 * ==========================================
 *
 * Wishlist identity is variantId.
 *
 * Same product + different variants
 * = separate wishlist items.
 */

export type WishlistItem = {
  product: WishlistProduct;
  variant: WishlistVariant;
};

/*
 * ==========================================
 * WISHLIST
 * ==========================================
 *
 * Guest wishlist:
 *   guestId + items
 *
 * Authenticated wishlist:
 *   user + items
 */

export type Wishlist = {
  _id?: string;
  user?: string;
  guestId?: string;
  items: WishlistItem[];
  createdAt?: string;
  updatedAt?: string;
};

/*
 * ==========================================
 * GET WISHLIST
 * ==========================================
 */

export type GetWishlistResponse = {
  success: boolean;
  data: Wishlist;
};

/*
 * ==========================================
 * ADD TO WISHLIST
 * ==========================================
 */

export type AddToWishlistPayload = {
  type: "PRODUCT";
  productId: string;
  variantId: string;
};

export type AddToWishlistResponse = {
  success: boolean;
  message: string;
  data: Wishlist;
};

/*
 * ==========================================
 * REMOVE FROM WISHLIST
 * ==========================================
 *
 * The API receives variantId, not productId.
 */

export type RemoveFromWishlistResponse = {
  success: boolean;
  message: string;
  data: Wishlist;
};

/*
 * ==========================================
 * CLEAR WISHLIST
 * ==========================================
 */

export type ClearWishlistResponse = {
  success: boolean;
  message: string;
  data: Wishlist;
};

/*
 * ==========================================
 * MERGE GUEST WISHLIST
 * ==========================================
 *
 * Backend reads guestWishlistId from
 * the HttpOnly cookie.
 */

export type MergeGuestWishlistResponse = {
  success: boolean;
  message: string;
  data: Wishlist;
};
