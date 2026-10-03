
import type { ProductImage } from "@/features/products/types/product.types";

export type BundleImage = {
  mediaId: string;
  url: string;
  publicId: string;
  alt?: string;
  isPrimary: boolean;
  sortOrder: number;
};
export interface BundleAppearance {
  cardBackgroundColor?: string | null;
  cardBorderColor?: string | null;
  titleColor?: string | null;
  descriptionColor?: string | null;
  priceColor?: string | null;
  discountPriceColor?: string | null;
  buttonBackgroundColor?: string | null;
  buttonTextColor?: string | null;
}
export type BundleProduct = {
  _id: string;
  name: string;
  slug: string;
  images: ProductImage[];
  status: string;
};

export type BundleVariant = {
  _id: string;
  product: BundleProduct;
  sku: string;
  price: number;
  discountPrice?: number;
  stockQuantity: number;
  lowStockThreshold?: number;
  unitName?: string;
  weight?: number;
  attributes: Record<string, string>;
  isActive: boolean;
};

export type BundleItem = {
  productVariant: BundleVariant;
  quantity: number;
};

export type Bundle = {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  description?: string;
  images: BundleImage[];
  items: BundleItem[];
  regularPrice: number;
  sellingPrice: number;
  status: "active" | "inactive" | "draft";
  startAt?: string;
  endAt?: string;
  appearance?: BundleAppearance | null;
  createdAt?: string;
  updatedAt?: string;
};

export type GetBundlesResponse = {
  success: boolean;
  message?: string;
  data: {
    bundles: Bundle[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
};

export type GetBundleResponse = {
  success: boolean;
  message?: string;
  data: Bundle;
};
