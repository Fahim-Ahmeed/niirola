
import type { Product } from "@/features/products/types/product.types";
import type { Bundle } from "@/features/bundles/types/bundle.types";

export type CatalogItemType = "product" | "bundle";

export type CatalogProductItem = {
  type: "product";
  id: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  regularPrice: number;
  discountPrice?: number;
  discountPercentage?: number;
  rating?: number;
  ratingCount?: number;
  product: Product;
};

export type CatalogBundleItem = {
  type: "bundle";
  id: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  regularPrice: number;
  discountPercentage?: number;
  bundle: Bundle;
};

export type CatalogItem = CatalogProductItem | CatalogBundleItem;

export type CatalogFilterType = "all" | "product" | "bundle";

export type GetCatalogResponse = {
  success: boolean;
  message?: string;
  data: CatalogItem[];
};

