import type { ProductImage } from "@/features/products/types/product.types";

const PRODUCT_PLACEHOLDER = "/images/placeholders/product-placeholder.jpg";

export function getPrimaryProductImage(images: ProductImage[] = []): ProductImage | undefined {
  return images.find((image) => image.isPrimary) ?? images[0];
}

export function getGalleryImages(
  productImages: ProductImage[] = [],
  variantImages: ProductImage[] = []
): ProductImage[] {
  return variantImages.length > 0 ? variantImages : productImages;
}

export function getProductImageUrl(
  productImages: ProductImage[] = [],
  variantImages: ProductImage[] = []
): string {
  const variantImage = getPrimaryProductImage(variantImages);
  const productImage = getPrimaryProductImage(productImages);

  return variantImage?.url ?? productImage?.url ?? PRODUCT_PLACEHOLDER;
}

export function getProductImageAlt(
  productImages: ProductImage[] = [],
  variantImages: ProductImage[] = [],
  productName: string
): string {
  const variantImage = getPrimaryProductImage(variantImages);
  const productImage = getPrimaryProductImage(productImages);

  return variantImage?.alt ?? productImage?.alt ?? productName;
}
