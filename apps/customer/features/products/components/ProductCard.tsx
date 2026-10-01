"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import type { Product } from "@/features/products/types/product.types";

import ProductDiscountBadge from "./ProductDiscountBadge";
import ProductPrice from "./ProductPrice";
import ProductRating from "./ProductRating";
import ProductAttributes from "./ProductAttributes";

import { getProductImageAlt, getProductImageUrl } from "@/utils/images";

import { useProductCartAction } from "@/features/cart/hooks/useProductCartAction";
import WishlistButton from "@/features/wishlist/components/WishlistButton";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();

  const { handleAddToCart, isProductInCart, isAddingToCart, isAuthLoading } =
    useProductCartAction();

  const variant = product.representativeVariant;

  const primaryImage = getProductImageUrl(product.images, variant?.images);

  const imageAlt = getProductImageAlt(product.images, variant?.images, product.name);

  const isOutOfStock = !variant || variant.stockQuantity <= 0;

  const isInCart = variant != null && isProductInCart(product._id, variant._id);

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
        backgroundColor: cardAppearance?.cardBackgroundColor ?? undefined,
        borderColor: cardAppearance?.cardBorderColor ?? undefined,
      }}
    >
      {/* ==========================================
          PRODUCT IMAGE
          ========================================== */}

      <div className="relative aspect-square overflow-hidden rounded-2xl bg-white">
        <Link href={`/product/${product.slug}`} className="relative block h-full w-full">
          <Image
            src={primaryImage}
            alt={imageAlt}
            fill
            sizes="
              (max-width: 640px) 100vw,
              (max-width: 1024px) 50vw,
              25vw
            "
            className="
              object-cover
              transition-transform
              duration-500
              ease-out
              group-hover:scale-105
            "
          />
        </Link>

        <ProductDiscountBadge
          variant={variant}
          backgroundColor={cardAppearance?.badgeBackgroundColor}
          textColor={cardAppearance?.badgeTextColor}
        />

        {variant && (
          <WishlistButton
            productId={product._id}
            variantId={variant._id}
            className="
              absolute
              bottom-3
              right-3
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
              hover:shadow-[0_6px_12px_rgba(15,23,42,0.10)]
            "
          />
        )}
      </div>

      {/* ==========================================
          PRODUCT INFO
          ========================================== */}

      <div className="flex flex-col items-center px-3 pb-4 pt-4 text-center">
        {product.brand?.name && (
          <p
            className="
              mb-1
              text-[11px]
              font-medium
              uppercase
              tracking-[0.16em]
              text-[#6F8075]
            "
          >
            {product.brand.name}
          </p>
        )}

        <Link
          href={`/product/${product.slug}`}
          className="
            line-clamp-2
            min-h-[40px]
            text-sm
            font-medium
            leading-5
            text-[var(--color-text)]
            transition-colors
            duration-200
            hover:text-[var(--color-primary)]
          "
          style={{
            color: cardAppearance?.titleColor ?? undefined,
          }}
        >
          {product.name}
        </Link>

        <div className="mt-2">
          <ProductRating
            rating={product.rating?.average ?? 0}
            reviewCount={product.rating?.count ?? 0}
          />
        </div>

        <div className="mt-2">
          <ProductPrice
            variant={variant}
            priceColor={cardAppearance?.priceColor}
            discountPriceColor={cardAppearance?.discountPriceColor}
          />
        </div>

        <div className="mt-2">
          <ProductAttributes attributes={variant?.attributes ?? {}} />
        </div>

        {/* ==========================================
            CART ACTION
            ========================================== */}

        <button
          type="button"
          disabled={isOutOfStock || isAuthLoading || (isAddingToCart && !isInCart)}
          onClick={handleCartAction}
          className={`
            mt-4
            flex
            w-full
            cursor-pointer
            items-center
            justify-center
            gap-2
            rounded-xl
            border
            px-4
            py-3
            text-sm
            font-medium
            transition-all
            duration-250

            ${
              isInCart
                ? `
                  border-[var(--color-primary)]
                  bg-white
                  text-[var(--color-primary)]
                  hover:bg-[var(--color-primary)]
                  hover:text-white
                  hover:shadow-[0_6px_12px_rgba(15,23,42,0.10)]
                `
                : `
                  border-[var(--color-primary)]
                  bg-[var(--color-button)]
                  text-white
                  hover:bg-[#24543E]
                  hover:shadow-[0_6px_12px_rgba(15,23,42,0.10)]
                `
            }

            disabled:cursor-not-allowed
            disabled:border-[#D4DCD6]
            disabled:bg-[#E6EBE7]
            disabled:text-[#6F8075]
            disabled:shadow-none
          `}
          style={{
            backgroundColor: cardAppearance?.buttonBackgroundColor ?? undefined,
            color: cardAppearance?.buttonTextColor ?? undefined,
          }}
        >
          {isOutOfStock
            ? "Out of Stock"
            : isAuthLoading
              ? "Checking..."
              : isAddingToCart
                ? "Adding..."
                : isInCart
                  ? "✓ In Cart · View Cart"
                  : "Add to Cart"}
        </button>
      </div>
    </article>
  );
}
