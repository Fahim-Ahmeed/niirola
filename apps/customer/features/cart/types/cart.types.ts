export interface CartProductImage {
  url: string;
  alt: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface CartProduct {
  _id: string;
  name: string;
  slug: string;
  images: CartProductImage[];
  isActive?: boolean;
}

export interface CartVariant {
  _id: string;
  sku: string;
  price: number;
  discountPrice?: number | null;
  stockQuantity: number;
  attributes: Record<string, string>;
  images: CartProductImage[];
  isActive: boolean;
  product?: string;
}

/*
 * ==========================================
 * CART BUNDLE
 * ==========================================
 *
 * Keep this flexible for the current backend
 * bundle response. We can make it stricter
 * once the actual populated bundle response
 * is confirmed.
 */

export interface CartBundle {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
  price?: number;
  discountPrice?: number | null;
  images?: CartProductImage[];
  isActive?: boolean;
}

/*
 * ==========================================
 * CART ITEMS
 * ==========================================
 */

export type CartItemType = "PRODUCT" | "BUNDLE";

export interface CartProductItem {
  type: "PRODUCT";
  product: CartProduct;
  variant: CartVariant;
  quantity: number;
}

export interface CartBundleItem {
  type: "BUNDLE";
  bundle: CartBundle;
  quantity: number;
}

export type CartItem = CartProductItem | CartBundleItem;

/*
 * ==========================================
 * CART
 * ==========================================
 */

export interface Cart {
  _id?: string;

  /*
   * Authenticated cart has user.
   * Guest cart is identified by the backend
   * guestCartId cookie, so user is optional.
   */
  user?: string;

  items: CartItem[];

  createdAt?: string;
  updatedAt?: string;
}

/*
 * ==========================================
 * GET CART
 * ==========================================
 */

export interface GetCartResponse {
  success: boolean;
  data: Cart;
}

/*
 * ==========================================
 * ADD TO CART
 * ==========================================
 */

export interface AddToCartProductPayload {
  type: "PRODUCT";
  productId: string;
  variantId: string;
  quantity: number;
}

export interface AddToCartBundlePayload {
  type: "BUNDLE";
  bundleId: string;
  quantity: number;
}

export type AddToCartPayload = AddToCartProductPayload | AddToCartBundlePayload;
export interface AddToCartResponse {
  success: boolean;
  message: string;
  data: Cart;
}
/*
 * ==========================================
 * UPDATE CART ITEM
 * ==========================================
 */

export interface UpdateCartItemPayload {
  quantity: number;
}

export interface UpdateCartItemResponse {
  success: boolean;
  message: string;
  data: Cart;
}

/*
 * ==========================================
 * REMOVE CART ITEM
 * ==========================================
 */

export interface RemoveCartItemResponse {
  success: boolean;
  message: string;
  data: Cart;
}

/*
 * ==========================================
 * CLEAR CART
 * ==========================================
 */

export interface ClearCartResponse {
  success: boolean;
  message: string;
  data: Cart;
}

/*
 * ==========================================
 * MERGE GUEST CART
 * ==========================================
 */

export interface MergeGuestCartResponse {
  success: boolean;
  message: string;
  data: Cart;
}
