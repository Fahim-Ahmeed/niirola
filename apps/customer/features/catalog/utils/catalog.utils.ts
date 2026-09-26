
import type {
  Product,
  ProductImage,
} from "@/features/products/types/product.types";
import type { Bundle } from "@/features/bundles/types/bundle.types";

import type {
  CatalogBundleItem,
  CatalogItem,
  CatalogProductItem,
} from "../types/catalog.types";

const getPrimaryImage = (images: ProductImage[]) => {
  return (
    images.find((image) => image.isPrimary)?.url ??
    images[0]?.url ??
    ""
  );
};

const calculateDiscountPercentage = (
  regularPrice: number,
  sellingPrice: number
) => {
  if (regularPrice <= 0 || sellingPrice >= regularPrice) {
    return undefined;
  }

  return Math.round(
    ((regularPrice - sellingPrice) / regularPrice) * 100
  );
};

export const normalizeProduct = (
  product: Product
): CatalogProductItem => {
  const variant = product.representativeVariant;

  const regularPrice = variant.price;
  const sellingPrice = variant.discountPrice ?? variant.price;

  return {
    type: "product",
    id: product._id,
    name: product.name,
    slug: product.slug,
    image:
      getPrimaryImage(variant.images) ||
      getPrimaryImage(product.images),
    price: sellingPrice,
    regularPrice,
    discountPrice: variant.discountPrice,
    discountPercentage: calculateDiscountPercentage(
      regularPrice,
      sellingPrice
    ),
    rating: product.rating.average,
    ratingCount: product.rating.count,
    product,
  };
};

export const normalizeBundle = (
  bundle: Bundle
): CatalogBundleItem => {
  const regularPrice = bundle.regularPrice;
  const sellingPrice = bundle.sellingPrice;

  return {
    type: "bundle",
    id: bundle._id,
    name: bundle.name,
    slug: bundle.slug,
    image: getPrimaryImage(bundle.images),
    price: sellingPrice,
    regularPrice,
    discountPercentage: calculateDiscountPercentage(
      regularPrice,
      sellingPrice
    ),
    bundle,
  };
};

export const normalizeProducts = (
  products: Product[]
): CatalogProductItem[] => {
  return products.map(normalizeProduct);
};

export const normalizeBundles = (
  bundles: Bundle[]
): CatalogBundleItem[] => {
  return bundles.map(normalizeBundle);
};

export const normalizeCatalog = (
  products: Product[],
  bundles: Bundle[]
): CatalogItem[] => {
  return [
    ...normalizeProducts(products),
    ...normalizeBundles(bundles),
  ];
};

