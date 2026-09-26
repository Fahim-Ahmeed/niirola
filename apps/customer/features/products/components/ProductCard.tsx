"use client";
import type { Product } from "@/features/products/types/product.types";
import Image from "next/image";
import Link from "next/link";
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
  const { handleAddToCart, isAddingToCart, isAuthLoading } = useProductCartAction();
  const variant = product.representativeVariant;

  /* =====================================================
     IMAGE
  ===================================================== */
  const primaryImage = getProductImageUrl(product.images, variant?.images);

  const imageAlt = getProductImageAlt(product.images, variant?.images, product.name);
  /* =====================================================
     PRICE
  ===================================================== */
  /* =====================================================
     STOCK
  ===================================================== */

  const isOutOfStock = !variant || variant.stockQuantity <= 0;

  /* =====================================================
     UI
  ===================================================== */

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
    >
      {/* =================================================
          PRODUCT IMAGE
      ================================================= */}

      <div className="relative aspect-square overflow-hidden rounded-2xl bg-[var(--color-background)]">
        <Link href={`/product/${product.slug}`} className="relative block h-full w-full">
          <Image
            src={primaryImage}
            alt={imageAlt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="
              object-cover
              transition-transform
              duration-500
              ease-out
              group-hover:scale-105
            "
          />
        </Link>

        {/* =================================================
            DISCOUNT BADGE
        ================================================= */}

        <ProductDiscountBadge variant={variant} />
        {/* =================================================
            WISHLIST
        ================================================= */}

        {variant && (
          <WishlistButton
            productId={product._id}
            variantId={variant._id}
            className=" absolute bottom-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#E8ECE8] bg-white/95 text-[#4A5B50] shadow-[0_2px_4px_rgba(15,23,42,0.08)] backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:bg-white hover:shadow-[0_6px_12px_rgba(15,23,42,0.10)] "
          />
        )}
      </div>

      {/* =================================================
          PRODUCT INFORMATION
      ================================================= */}

      <div
        className="
          flex
          flex-col
          items-center
          px-3
          pb-4
          pt-4
          text-center
        "
      >
        {/* =================================================
            BRAND
        ================================================= */}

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

        {/* =================================================
            PRODUCT NAME
        ================================================= */}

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
        >
          {product.name}
        </Link>

        {/* =================================================
            RATING
        ================================================= */}

        <div className="mt-2">
          <ProductRating
            rating={product.rating?.average ?? 0}
            reviewCount={product.rating?.count ?? 0}
          />
        </div>

        {/* =================================================
            PRICE
        ================================================= */}

        <div className="mt-2">
          <ProductPrice variant={variant} />
        </div>

        {/* =================================================
            PRODUCT ATTRIBUTES
        ================================================= */}

        <div className="mt-2">
          <ProductAttributes attributes={variant?.attributes ?? {}} />
        </div>

        {/* =================================================
            ADD TO CART
        ================================================= */}

        <button
          type="button"
          disabled={isOutOfStock || isAddingToCart || isAuthLoading}
          onClick={() =>
            handleAddToCart({
              productId: product._id,
              variantId: variant?._id ?? "",
              quantity: 1,
            })
          }
          className="
    mt-4
    flex
    w-full
    cursor-pointer
    items-center
    justify-center
    gap-2
    rounded-xl
    border
    border-[var(--color-primary)]
    bg-[var(--color-button)]
    px-4
    py-3
    text-sm
    font-medium
    text-white
    transition-all
    duration-250
    hover:bg-[#24543E]
    hover:shadow-[0_6px_12px_rgba(15,23,42,0.10)]
    disabled:cursor-not-allowed
    disabled:border-[#D4DCD6]
    disabled:bg-[#E6EBE7]
    disabled:text-[#6F8075]
    disabled:shadow-none
  "
        >
          {isOutOfStock
            ? "Out of Stock"
            : isAuthLoading
              ? "Checking..."
              : isAddingToCart
                ? "Adding..."
                : "Add to Cart"}
        </button>
      </div>
    </article>
  );
}
