
"use client";

import Image from "next/image";
import Link from "next/link";
import { Eye } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import type { Product } from "@/features/products/types/product.types";

import ProductDiscountBadge from "./ProductDiscountBadge";
import ProductBadge from "./ProductBadge";
import ProductPrice from "./ProductPrice";
import ProductRating from "./ProductRating";
import ProductAttributes from "./ProductAttributes";
import ProductQuickView from "./ProductQuickView";

import type { ProductGridBadgeMode } from "./ProductGrid";

import { getProductImageAlt, getProductImageUrl } from "@/utils/images";

import { useProductCartAction } from "@/features/cart/hooks/useProductCartAction";
import WishlistButton from "@/features/wishlist/components/WishlistButton";

interface ProductCardProps {
  product: Product;
  badgeMode?: ProductGridBadgeMode;
  campaignBadge?: string;
}

export default function ProductCard({
  product,
  badgeMode = "default",
  campaignBadge,
}: ProductCardProps) {
  const router = useRouter();

  const [isQuickViewOpen, setIsQuickViewOpen] =
    useState(false);

  const {
    handleAddToCart,
    isProductInCart,
    isAddingToCart,
    isAuthLoading,
  } = useProductCartAction();

  const variant = product.representativeVariant;

  const primaryImage = getProductImageUrl(
    product.images,
    variant?.images,
  );

  const imageAlt = getProductImageAlt(
    product.images,
    variant?.images,
    product.name,
  );

  const secondaryImage =
    product.images?.find(
      (image) =>
        !image.isPrimary &&
        image.url !== primaryImage,
    )?.url ??
    variant?.images?.find(
      (image) =>
        !image.isPrimary &&
        image.url !== primaryImage,
    )?.url;

  const isOutOfStock =
    !variant || variant.stockQuantity <= 0;

  const isInCart =
    variant != null &&
    isProductInCart(product._id, variant._id);

  const cardAppearance = product.appearance?.card;

  const handleCartAction = async () => {
    if (!variant) {
      return;
    }

    if (isInCart) {
      router.push("/cart");
      return;
    }

    await handleAddToCart({
      productId: product._id,
      variantId: variant._id,
      quantity: 1,
    });
  };

  return (
    <>
      <article
        className="
          group
          w-full
          overflow-hidden
          rounded-2xl
          border
          border-[#E8ECE8]
          bg-white
          transition-shadow
          duration-250
          hover:shadow-[0_6px_12px_rgba(15,23,42,0.10)]
        "
        style={{
          backgroundColor:
            cardAppearance?.cardBackgroundColor ??
            undefined,
          borderColor:
            cardAppearance?.cardBorderColor ??
            undefined,
        }}
      >
        {/* ==========================================
            PRODUCT IMAGE
            ========================================== */}

        <div className="relative aspect-square overflow-hidden rounded-2xl bg-white">
          <Link
            href={`/product/${product.slug}`}
            className="relative block h-full w-full"
          >
            <Image
              src={primaryImage}
              alt={imageAlt}
              fill
              sizes="
                (max-width: 640px) 50vw,
                (max-width: 1024px) 33vw,
                25vw
              "
              className="
                object-cover
                transition-all
                duration-500
                ease-out
                group-hover:scale-105
              "
            />

            {secondaryImage && (
              <Image
                src={secondaryImage}
                alt={`${imageAlt} alternate view`}
                fill
                sizes="
                  (max-width: 640px) 50vw,
                  (max-width: 1024px) 33vw,
                  25vw
                "
                className="
                  object-cover
                  opacity-0
                  transition-all
                  duration-500
                  ease-out
                  group-hover:scale-105
                  group-hover:opacity-100
                "
              />
            )}
          </Link>

          {/* ==========================================
              LEFT BADGE
              Existing discount / section badge
              ========================================== */}

          {badgeMode === "default" ? (
            <ProductDiscountBadge
              variant={variant}
              backgroundColor={
                cardAppearance?.badgeBackgroundColor
              }
              textColor={
                cardAppearance?.badgeTextColor
              }
            />
          ) : (
            <ProductBadge
              variant={variant}
              createdAt={product.createdAt}
              mode={badgeMode}
              backgroundColor={
                cardAppearance?.badgeBackgroundColor
              }
              textColor={
                cardAppearance?.badgeTextColor
              }
            />
          )}

          {/* ==========================================
              RIGHT BADGE
              Contextual campaign badge
              ========================================== */}

          {campaignBadge && (
            <span
              className="
                absolute
                right-2
                top-2
                z-10
                max-w-[calc(100%-3.5rem)]
                truncate
                rounded-md
                bg-[var(--color-primary)]
                px-2
                py-1
                text-[9px]
                font-semibold
                leading-none
                text-white
                shadow-sm
                sm:text-[10px]
              "
              style={{
                backgroundColor:
                  cardAppearance?.badgeBackgroundColor ??
                  undefined,
                color:
                  cardAppearance?.badgeTextColor ??
                  undefined,
              }}
              title={campaignBadge}
            >
              {campaignBadge}
            </span>
          )}

          {/* ==========================================
              WISHLIST
              ========================================== */}

          {variant && (
            <WishlistButton
              productId={product._id}
              variantId={variant._id}
              className="
                absolute
                right-2
                top-11
                z-20
                flex
                h-9
                w-9
                items-center
                justify-center
                rounded-full
                border
                border-[#E8ECE8]
                bg-white/95
                text-[#4A5B50]
                shadow-[0_2px_4px_rgba(15,23,42,0.08)]
                backdrop-blur-sm
                transition-all
                duration-200
                hover:scale-105
                hover:bg-white
              "
            />
          )}

          {/* ==========================================
              QUICK VIEW
              ========================================== */}

          <button
            type="button"
            onClick={() => setIsQuickViewOpen(true)}
            aria-label={`Quick view ${product.name}`}
            className="
              absolute
              bottom-2
              left-2
              z-20
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-full
              border
              border-[#E8ECE8]
              bg-white/95
              text-[#4A5B50]
              opacity-100
              shadow-[0_2px_4px_rgba(15,23,42,0.08)]
              backdrop-blur-sm
              transition-all
              duration-200
              hover:scale-105
              hover:bg-white
              sm:opacity-0
              sm:group-hover:opacity-100
            "
          >
            <Eye size={17} />
          </button>
        </div>

        {/* ==========================================
            PRODUCT INFO
            ========================================== */}

        <div className="flex flex-col items-center px-2.5 pb-3.5 pt-3 sm:px-3 sm:pb-4 sm:pt-4">
          {product.brand?.name && (
            <p
              className="
                mb-1
                line-clamp-1
                text-[9px]
                font-medium
                uppercase
                tracking-[0.13em]
                text-[#6F8075]
                sm:text-[11px]
                sm:tracking-[0.16em]
              "
            >
              {product.brand.name}
            </p>
          )}

          <Link
            href={`/product/${product.slug}`}
            className="
              line-clamp-2
              min-h-[36px]
              text-[13px]
              font-medium
              leading-[18px]
              text-[var(--color-text)]
              transition-colors
              duration-200
              hover:text-[var(--color-primary)]
              sm:min-h-[40px]
              sm:text-sm
              sm:leading-5
            "
            style={{
              color:
                cardAppearance?.titleColor ??
                undefined,
            }}
          >
            {product.name}
          </Link>

          <div className="mt-1.5 sm:mt-2">
            <ProductRating
              rating={product.rating?.average ?? 0}
              reviewCount={product.rating?.count ?? 0}
            />
          </div>

          <div className="mt-1.5 sm:mt-2">
            <ProductPrice
              variant={variant}
              priceColor={
                cardAppearance?.priceColor
              }
              discountPriceColor={
                cardAppearance?.discountPriceColor
              }
            />
          </div>

          <div className="mt-1.5 sm:mt-2">
            <ProductAttributes
              attributes={variant?.attributes ?? {}}
            />
          </div>

          {/* CART ACTION */}

          <button
            type="button"
            disabled={
              isOutOfStock ||
              isAuthLoading ||
              (isAddingToCart && !isInCart)
            }
            onClick={handleCartAction}
            className={`
              mt-3
              flex
              min-h-10
              w-full
              cursor-pointer
              items-center
              justify-center
              gap-1
              rounded-xl
              border
              px-2
              py-2.5
              text-[11px]
              font-medium
              transition-all
              duration-250
              sm:mt-4
              sm:min-h-11
              sm:gap-2
              sm:px-4
              sm:py-3
              sm:text-sm

              ${
                isInCart
                  ? `
                    border-[var(--color-primary)]
                    bg-white
                    text-[var(--color-primary)]
                    hover:bg-[var(--color-primary)]
                    hover:text-white
                  `
                  : `
                    border-[var(--color-primary)]
                    bg-[var(--color-button)]
                    text-white
                    hover:opacity-90
                  `
              }

              disabled:cursor-not-allowed
              disabled:border-[#D4DCD6]
              disabled:bg-[#E6EBE7]
              disabled:text-[#6F8075]
              disabled:shadow-none
            `}
            style={{
              backgroundColor:
                isInCart
                  ? undefined
                  : cardAppearance?.buttonBackgroundColor ??
                    undefined,
              color:
                cardAppearance?.buttonTextColor ??
                undefined,
            }}
          >
            {isOutOfStock
              ? "Out of Stock"
              : isAuthLoading
                ? "Checking..."
                : isAddingToCart
                  ? "Adding..."
                  : isInCart
                    ? "✓ In Cart"
                    : "Add to Cart"}
          </button>
        </div>
      </article>

      <ProductQuickView
        product={product}
        open={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
      />
    </>
  );
}

