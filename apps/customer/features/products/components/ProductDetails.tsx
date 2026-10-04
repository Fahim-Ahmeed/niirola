"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import ProductDescriptionAccordion from "./ProductDescriptionAccordion";
import ProductGallery from "./ProductGallery";
import ProductPurchaseActions from "./ProductPurchaseActions";
import ProductQuantitySelector from "./ProductQuantitySelector";
import ProductRating from "./ProductRating";
import ProductVariantSelector from "./ProductVariantSelector";

import { useAuth } from "@/features/auth/context/AuthContext";
import { useCart } from "@/features/cart/hooks/useCart";
import { useProductVariant } from "@/features/products/hooks/useProductVariant";
import WishlistButton from "@/features/wishlist/components/WishlistButton";

import type { ProductDetails as ProductDetailsType } from "@/features/products/types/product.types";
import { getProductPricing } from "@/utils/pricing";
import { sanitizeHtml } from "@/utils/sanitizeHtml";

interface ProductDetailsProps {
  product: ProductDetailsType;
}

export default function ProductDetails({ product }: ProductDetailsProps) {
  const router = useRouter();

  const { isLoading: isAuthLoading } = useAuth();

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
    if (!variant) return;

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
  console.log("BRAND:", product.brand);
  console.log("BRAND LOGO:", product.brand?.logo);
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* PRODUCT GALLERY */}

        <ProductGallery
          key={variant?._id ?? "product-images"}
          productImages={product.images}
          variantImages={variant?.images}
          productName={product.name}
        />

        {/* PRODUCT INFORMATION */}

        <div
          className="flex min-w-0 flex-col"
          style={{
            backgroundColor: detailsAppearance?.backgroundColor ?? undefined,
          }}
        >
          {/* BRAND */}
          {product.brand && (
            <Link
              href={`/brands/${product.brand.slug}`}
              className="inline-flex w-fit items-center"
              aria-label={`View ${product.brand.name} brand`}
            >
              {product.brand.logo?.url ? (
                <div className="relative h-10 w-32 sm:h-12 sm:w-40">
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
              font-['Plus_Jakarta_Sans']
              text-2xl
              font-semibold
              leading-tight
              text-[var(--color-text)]
              sm:text-3xl
            "
            style={{ color: cardAppearance?.titleColor ?? undefined }}
          >
            {product.name}
          </h1>

          {/* RATING + WISHLIST */}

          <div className="mt-3 flex items-center justify-between gap-4">
            <ProductRating
              rating={product.rating?.average ?? 0}
              reviewCount={product.rating?.count ?? 0}
            />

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
                max-w-xl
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

          <div className="mt-6 flex flex-wrap items-center gap-3">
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
            <div className="mt-7">
              <ProductVariantSelector
                variants={variants}
                selectedVariantId={selectedVariantId}
                onSelect={handleVariantChange}
              />
            </div>
          )}

          {/* SELECTED VARIANT INFORMATION */}

          {variant && (
            <div className="mt-6 space-y-3 text-sm">
              <div
                className="
                  flex
                  items-center
                  justify-between
                  gap-4
                  border-b
                  border-[#E8ECE8]
                  pb-2
                "
              >
                <span className="text-[#6F8075]">SKU</span>

                <span className="text-right font-medium text-[#334139]">{variant.sku}</span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-[#6F8075]">Availability</span>

                <span
                  className={
                    stockQuantity > 0 ? "font-medium text-[#2E7D32]" : "font-medium text-[#D32F2F]"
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
            <p className="mt-3 text-xs leading-5 text-[#7A8A80]">
              Buy Now takes you directly to checkout with your selected variant and quantity.
            </p>
          )}
        </div>
      </div>

      {/* PRODUCT DETAILS */}

      {product.description && (
        <section className="mt-12">
          <div className="mb-2">
            <h2
              className="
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

          <ProductDescriptionAccordion
            description={product.description}
            titleColor={cardAppearance?.titleColor}
            descriptionColor={cardAppearance?.descriptionColor}
          />
        </section>
      )}
    </section>
  );
}
