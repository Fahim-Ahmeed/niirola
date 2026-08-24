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

export interface CartItem {
  product: CartProduct;
  variant: CartVariant;
  quantity: number;
}

export interface Cart {
  _id?: string;
  user: string;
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

export interface AddToCartPayload {
  productId: string;
  variantId: string;
  quantity: number;
}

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
