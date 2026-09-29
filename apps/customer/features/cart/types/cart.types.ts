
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
  unitName?: string;
  weight?: number;
  attributes: Record<string, string>;
  images: CartProductImage[];
  isActive: boolean;
  product?: string;
}

export interface CartBundle {
  _id: string;
  name: string;
  slug?: string;
  sku?: string;
  description?: string;
  images?: CartProductImage[];
  regularPrice: number;
  sellingPrice: number;
  status?: "active" | "inactive" | string;
  startAt?: string | null;
  endAt?: string | null;
}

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

export interface Cart {
  _id?: string;
  user?: string;
  guestId?: string;
  items: CartItem[];
  createdAt?: string;
  updatedAt?: string;
}

export interface GetCartResponse {
  success: boolean;
  data: Cart;
}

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

export type AddToCartPayload =
  | AddToCartProductPayload
  | AddToCartBundlePayload;

export interface UpdateCartItemPayload {
  quantity: number;
}

export interface UpdateProductCartItemInput {
  type: "PRODUCT";
  variantId: string;
}

export interface UpdateBundleCartItemInput {
  type: "BUNDLE";
  bundleId: string;
}

export type UpdateCartItemInput =
  | UpdateProductCartItemInput
  | UpdateBundleCartItemInput;

export interface RemoveProductCartItemInput {
  type: "PRODUCT";
  variantId: string;
}

export interface RemoveBundleCartItemInput {
  type: "BUNDLE";
  bundleId: string;
}

export type RemoveCartItemInput =
  | RemoveProductCartItemInput
  | RemoveBundleCartItemInput;

export interface AddToCartResponse {
  success: boolean;
  message?: string;
  data: Cart;
}

export interface UpdateCartItemResponse {
  success: boolean;
  message?: string;
  data: Cart;
}

export interface RemoveCartItemResponse {
  success: boolean;
  message?: string;
  data: Cart;
}

export interface ClearCartResponse {
  success: boolean;
  message?: string;
  data: Cart;
}

export interface MergeGuestCartResponse {
  success: boolean;
  message?: string;
  data: Cart;
}
