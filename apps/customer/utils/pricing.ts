type PricingSource = {
  price: number;
  discountPrice?: number | null;
};

export function getProductPricing(variant?: PricingSource | null) {
  const regularPrice = variant?.price ?? 0;

  const salePrice =
    variant?.discountPrice != null && variant.discountPrice < regularPrice
      ? variant.discountPrice
      : regularPrice;

  const hasDiscount = salePrice < regularPrice;

  const discountPercentage = hasDiscount
    ? Math.round(((regularPrice - salePrice) / regularPrice) * 100)
    : 0;

  return {
    regularPrice,
    salePrice,
    hasDiscount,
    discountPercentage,
  };
}
