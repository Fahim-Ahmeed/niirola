"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import type { ProductDetails as ProductDetailsType } from "@/features/products/types/product.types";
import { useAuth } from "@/features/auth/context/AuthContext";
import { useCart } from "@/features/cart/hooks/useCart";
import MoreFromBrand from "@/features/products/components/MoreFromBrand";
import ProductDescriptionAccordion from "@/features/products/components/ProductDescriptionAccordion";
import ProductGallery from "@/features/products/components/ProductGallery";
import ProductPurchaseActions from "@/features/products/components/ProductPurchaseActions";
import ProductQuantitySelector from "@/features/products/components/ProductQuantitySelector";
import ProductRating from "@/features/products/components/ProductRating";
import ProductVariantSelector from "@/features/products/components/ProductVariantSelector";
import RecentlyViewed from "@/features/products/components/RecentlyViewed";
import RelatedProducts from "@/features/products/components/RelatedProducts";
import { useProductVariant } from "@/features/products/hooks/useProductVariant";
import useRecentlyViewedProducts from "@/features/products/hooks/useRecentlyViewedProducts";
import WishlistButton from "@/features/wishlist/components/WishlistButton";
import { getProductPricing } from "@/utils/pricing";
import { sanitizeHtml } from "@/utils/sanitizeHtml";

interface ProductDetailsProps {
  product: ProductDetailsType;
}

export default function ProductDetails({ product }: ProductDetailsProps) {
  const router = useRouter();
  const { isLoading: isAuthLoading } = useAuth();

  useRecentlyViewedProducts(product._id);

  const { variants, selectedVariant, selectedVariantId, selectVariant } = useProductVariant(
    product.variants
  );

  const { addToCart, isAddingToCart } = useCart();

  const variant = selectedVariant;
  const cardAppearance = product.appearance?.card;
  const detailsAppearance = product.appearance?.details;

  const [quantity, setQuantity] = useState(1);

  /*
   * =====================================================
   * PRICING
   * =====================================================
   */

  const { regularPrice, salePrice, hasDiscount, discountPercentage } = getProductPricing(variant);

  /*
   * =====================================================
   * STOCK
   * =====================================================
   */

  const stockQuantity = variant?.stockQuantity ?? 0;
  const isOutOfStock = !variant || stockQuantity <= 0;

  /*
   * =====================================================
   * VARIANT
   * =====================================================
   */

  const handleVariantChange = (variantId: string) => {
    selectVariant(variantId);
    setQuantity(1);
  };

  /*
   * =====================================================
   * QUANTITY
   * =====================================================
   */

  const decreaseQuantity = () => {
    setQuantity((currentQuantity) => Math.max(currentQuantity - 1, 1));
  };

  const increaseQuantity = () => {
    if (!variant) {
      return;
    }

    setQuantity((currentQuantity) => Math.min(currentQuantity + 1, stockQuantity));
  };

  /*
   * =====================================================
   * ADD TO CART
   * =====================================================
   */

  const handleAddToCart = async () => {
    if (!variant || isOutOfStock || isAddingToCart || isAuthLoading) {
      return;
    }

    try {
      await addToCart({
        type: "PRODUCT",
        productId: product._id,
        variantId: variant._id,
        quantity,
      });
    } catch (error: unknown) {
      console.error("FAILED TO ADD TO CART:", error);
    }
  };

  /*
   * =====================================================
   * BUY NOW
   * =====================================================
   */

  const handleBuyNow = () => {
    if (!variant || isOutOfStock || isAuthLoading) {
      return;
    }

    const params = new URLSearchParams({
      productId: product._id,
      variantId: variant._id,
      quantity: quantity.toString(),
    });

    router.push(`/checkout?${params.toString()}`);
  };

  return (
    <section className="mx-auto w-full max-w-7xl min-w-0 overflow-hidden px-4 py-8 sm:px-6 lg:px-8">
      {/* =====================================================
          MAIN PRODUCT LAYOUT
          LEFT  = 2/3
          RIGHT = 1/3
          ===================================================== */}

      <div
        className="
          grid
          w-full
          min-w-0
          max-w-full
          grid-cols-1
          gap-8
          lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]
          lg:items-start
          lg:gap-x-10
        "
      >
        {/* =====================================================
            LEFT COLUMN — 2/3 WIDTH
            ===================================================== */}

        <div className="order-1 min-w-0 max-w-full">
          {/* =====================================================
              PRODUCT GALLERY + PRODUCT INFORMATION
              ===================================================== */}

          <div className="grid w-full min-w-0 max-w-full gap-8 lg:grid-cols-2 lg:gap-10">
            {/* PRODUCT GALLERY */}

            <div className="min-w-0 max-w-full">
              <ProductGallery
                key={variant?._id ?? "product-images"}
                productImages={product.images}
                variantImages={variant?.images}
                productName={product.name}
              />
            </div>

            {/* PRODUCT INFORMATION */}

            <div
              className="flex min-w-0 max-w-full flex-col overflow-hidden"
              style={{
                backgroundColor: detailsAppearance?.backgroundColor ?? undefined,
              }}
            >
              {/* BRAND */}

              {product.brand && (
                <Link
                  href={`/brands/${product.brand.slug}`}
                  className="inline-flex w-fit max-w-full items-center"
                  aria-label={`View ${product.brand.name} brand`}
                >
                  {product.brand.logo?.url ? (
                    <div className="relative h-10 w-32 max-w-full sm:h-12 sm:w-40">
                      <Image
                        src={product.brand.logo.url}
                        alt={product.brand.logo.alt || product.brand.name}
                        fill
                        sizes="160px"
                        className="object-contain object-left"
                      />
                    </div>
                  ) : (
                    <span
                      className="
                        max-w-full
                        break-words
                        text-xs
                        font-medium
                        uppercase
                        tracking-[0.18em]
                        text-[#6F8075]
                        transition-colors
                        hover:text-[var(--color-primary)]
                      "
                    >
                      {product.brand.name}
                    </span>
                  )}
                </Link>
              )}

              {/* PRODUCT NAME */}

              <h1
                className="
                  mt-2
                  max-w-full
                  break-words
                  font-['Plus_Jakarta_Sans']
                  text-2xl
                  font-semibold
                  leading-tight
                  text-[var(--color-text)]
                  sm:text-3xl
                "
                style={{
                  color: cardAppearance?.titleColor ?? undefined,
                }}
              >
                {product.name}
              </h1>

              {/* RATING + WISHLIST */}

              <div className="mt-3 flex min-w-0 items-center justify-between gap-4">
                <div className="min-w-0">
                  <ProductRating
                    rating={product.rating?.average ?? 0}
                    reviewCount={product.rating?.count ?? 0}
                  />
                </div>

                {variant && (
                  <WishlistButton
                    productId={product._id}
                    variantId={variant._id}
                    className="
                      flex
                      h-10
                      w-10
                      shrink-0
                      items-center
                      justify-center
                      rounded-full
                      border
                      border-[#E8ECE8]
                      bg-white
                      text-[#4A5B50]
                      shadow-[0_2px_4px_rgba(15,23,42,0.06)]
                      transition-all
                      duration-200
                      hover:scale-105
                      hover:border-[var(--color-primary)]
                      hover:text-[var(--color-primary)]
                      hover:shadow-[0_6px_12px_rgba(15,23,42,0.10)]
                    "
                  />
                )}
              </div>

              {/* SHORT DESCRIPTION */}

              {product.shortDescription && (
                <div
                  className="
                    mt-5
                    max-w-full
                    overflow-hidden
                    text-sm
                    leading-6
                    text-[#64766A]
                    sm:text-[15px]
                  "
                  style={{
                    color: cardAppearance?.descriptionColor ?? undefined,
                  }}
                  dangerouslySetInnerHTML={{
                    __html: sanitizeHtml(product.shortDescription),
                  }}
                />
              )}

              {/* PRICE */}

              <div className="mt-6 flex min-w-0 max-w-full flex-wrap items-center gap-3">
                <span
                  className="
                    text-2xl
                    font-semibold
                    text-[var(--color-primary)]
                  "
                  style={{
                    color: cardAppearance?.priceColor ?? undefined,
                  }}
                >
                  ৳{salePrice.toLocaleString("en-BD")}
                </span>

                {hasDiscount && (
                  <span
                    className="
                      text-sm
                      text-[#6F8075]
                      line-through
                    "
                    style={{
                      color: cardAppearance?.discountPriceColor ?? undefined,
                    }}
                  >
                    ৳{regularPrice.toLocaleString("en-BD")}
                  </span>
                )}

                {hasDiscount && (
                  <span
                    className="
                      rounded-md
                      px-2.5
                      py-1
                      text-xs
                      font-semibold
                    "
                    style={{
                      backgroundColor: cardAppearance?.badgeBackgroundColor ?? undefined,
                      color: cardAppearance?.badgeTextColor ?? undefined,
                    }}
                  >
                    {discountPercentage}% OFF
                  </span>
                )}
              </div>

              {/* VARIANT SELECTOR */}

              {variants.length > 0 && (
                <div className="mt-7 min-w-0 max-w-full">
                  <ProductVariantSelector
                    variants={variants}
                    selectedVariantId={selectedVariantId}
                    onSelect={handleVariantChange}
                  />
                </div>
              )}

              {/* SELECTED VARIANT INFORMATION */}

              {variant && (
                <div className="mt-6 min-w-0 space-y-3 text-sm">
                  <div
                    className="
                      flex
                      min-w-0
                      items-center
                      justify-between
                      gap-4
                      border-b
                      border-[#E8ECE8]
                      pb-2
                    "
                  >
                    <span className="shrink-0 text-[#6F8075]">SKU</span>

                    <span className="min-w-0 break-all text-right font-medium text-[#334139]">
                      {variant.sku}
                    </span>
                  </div>

                  <div className="flex min-w-0 items-center justify-between gap-4">
                    <span className="shrink-0 text-[#6F8075]">Availability</span>

                    <span
                      className={
                        stockQuantity > 0
                          ? "text-right font-medium text-[#2E7D32]"
                          : "text-right font-medium text-[#D32F2F]"
                      }
                    >
                      {stockQuantity > 0 ? `${stockQuantity} available` : "Out of stock"}
                    </span>
                  </div>
                </div>
              )}

              {/* QUANTITY */}

              {!isOutOfStock && (
                <ProductQuantitySelector
                  quantity={quantity}
                  stockQuantity={stockQuantity}
                  disabled={isAddingToCart}
                  onDecrease={decreaseQuantity}
                  onIncrease={increaseQuantity}
                />
              )}

              {/* PURCHASE ACTIONS */}

              <ProductPurchaseActions
                isOutOfStock={isOutOfStock}
                isAuthLoading={isAuthLoading}
                isAddingToCart={isAddingToCart}
                onAddToCart={handleAddToCart}
                onBuyNow={handleBuyNow}
                buttonBackgroundColor={cardAppearance?.buttonBackgroundColor}
                buttonTextColor={cardAppearance?.buttonTextColor}
              />

              {/* PURCHASE NOTE */}

              {!isOutOfStock && (
                <p className="mt-3 max-w-full text-xs leading-5 text-[#7A8A80]">
                  Buy Now takes you directly to checkout with your selected variant and quantity.
                </p>
              )}
            </div>
          </div>

          {/* =====================================================
              PRODUCT DETAILS
              ===================================================== */}

          {product.description && (
            <section className="mt-12 min-w-0 max-w-full">
              <div className="mb-2">
                <h2
                  className="
                    max-w-full
                    break-words
                    font-['Plus_Jakarta_Sans']
                    text-2xl
                    font-semibold
                    leading-tight
                    tracking-tight
                    text-[var(--color-text)]
                    sm:text-3xl
                  "
                  style={{
                    color: cardAppearance?.titleColor ?? undefined,
                  }}
                >
                  Product Details
                </h2>

                <div className="mt-3 h-px w-full bg-[#E8ECE8]" />
              </div>

              <div className="min-w-0 max-w-full overflow-hidden">
                <ProductDescriptionAccordion
                  description={product.description}
                  titleColor={cardAppearance?.titleColor}
                  descriptionColor={cardAppearance?.descriptionColor}
                />
              </div>
            </section>
          )}

          {/* =====================================================
              RELATED PRODUCTS — MOBILE / TABLET
              ===================================================== */}

          <div className="mt-8 min-w-0 max-w-full lg:hidden">
            <RelatedProducts productId={product._id} />
          </div>

          {/* =====================================================
              MORE FROM BRAND
              ===================================================== */}

          <div className="min-w-0 max-w-full">
            <MoreFromBrand
              productId={product._id}
              brandSlug={product.brand?.slug}
              brandName={product.brand?.name}
            />
          </div>

          {/* =====================================================
              RECENTLY VIEWED
              ===================================================== */}

          <div className="min-w-0 max-w-full">
            <RecentlyViewed key={product._id} productId={product._id} />
          </div>
        </div>

        {/* =====================================================
            RIGHT COLUMN — 1/3 WIDTH
            RELATED PRODUCTS — DESKTOP ONLY
            ===================================================== */}

        <aside className="order-2 hidden min-w-0 max-w-full lg:block">
          <RelatedProducts productId={product._id} />
        </aside>
      </div>
    </section>
  );
}
