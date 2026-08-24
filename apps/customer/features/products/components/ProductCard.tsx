"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import ProductRating from "./ProductRating";
import ProductAttributes from "./ProductAttributes";
import { useCart } from "@/features/cart/hooks/useCart";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/context/AuthContext";

interface ProductImage {
  url: string;
  alt?: string;
  isPrimary?: boolean;
  sortOrder?: number;
}

interface Brand {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
}

interface Category {
  _id: string;
  name: string;
  slug: string;
}

interface Rating {
  average: number;
  count: number;
}

interface RepresentativeVariant {
  _id: string;
  product: string;
  sku: string;
  price: number;
  discountPrice?: number;
  stockQuantity: number;
  attributes?: Record<string, string>;
  images?: ProductImage[];
  isActive: boolean;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description?: string;

  brand?: Brand;
  category?: Category;

  images?: ProductImage[];

  rating?: Rating;

  representativeVariant?: RepresentativeVariant;

  isActive: boolean;
}

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();

  const { user, isLoading: isAuthLoading } = useAuth();

  const variant = product.representativeVariant;
  const { addToCart, isAddingToCart } = useCart();
  const handleAddToCart = async () => {
    if (!variant || isOutOfStock || isAddingToCart || isAuthLoading) {
      return;
    }

    if (!user) {
      router.push("/login");
      return;
    }

    try {
      await addToCart({
        productId: product._id,
        variantId: variant._id,
        quantity: 1,
      });
    } catch (error: unknown) {
      console.error("FAILED TO ADD TO CART:", error);
    }
  };

  /* =====================================================
     IMAGE
  ===================================================== */

  const variantPrimaryImage =
    variant?.images?.find((image) => image.isPrimary)?.url || variant?.images?.[0]?.url;
  const productPrimaryImage =
    product.images?.find((image) => image.isPrimary)?.url || product.images?.[0]?.url;

  const primaryImage =
    variantPrimaryImage || productPrimaryImage || "/images/placeholders/product-placeholder.jpg";

  const imageAlt =
    variant?.images?.find((image) => image.isPrimary)?.alt ||
    product.images?.find((image) => image.isPrimary)?.alt ||
    product.name;

  /* =====================================================
     PRICE
  ===================================================== */

  const regularPrice = variant?.price ?? 0;

  const salePrice =
    variant?.discountPrice !== undefined && variant.discountPrice < regularPrice
      ? variant.discountPrice
      : regularPrice;

  const hasDiscount = salePrice < regularPrice;

  const discountPercentage = hasDiscount
    ? Math.round(((regularPrice - salePrice) / regularPrice) * 100)
    : 0;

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

      <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#F7F8F5]">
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

        {hasDiscount && (
          <span
            className="
              absolute
              left-2
              top-2
              z-10
              rounded-md
              bg-[#2F6B4F]
              px-2
              py-1
              text-[10px]
              font-semibold
              leading-none
              text-white
            "
          >
            {discountPercentage}% OFF
          </span>
        )}

        {/* =================================================
            WISHLIST
        ================================================= */}

        <button
          type="button"
          aria-label="Add to wishlist"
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
            shadow-[0_2px_4px_rgba(15,23,42,0.08)]
            backdrop-blur-sm
            transition-all
            duration-200
            hover:scale-105
            hover:bg-white
            hover:shadow-[0_6px_12px_rgba(15,23,42,0.10)]
          "
        >
          <Heart size={18} strokeWidth={1.7} className="text-[#4A5B50]" />
        </button>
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
            text-[#1F2923]
            transition-colors
            duration-200
            hover:text-[#2F6B4F]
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

        <div className="mt-2 flex items-center justify-center gap-2">
          <span className="text-base font-semibold text-[#2F6B4F]">
            ৳{salePrice.toLocaleString("en-BD")}
          </span>

          {hasDiscount && (
            <span className="text-xs text-[#6F8075] line-through">
              ৳{regularPrice.toLocaleString("en-BD")}
            </span>
          )}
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
          onClick={handleAddToCart}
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
    border-[#2F6B4F]
    bg-[#2F6B4F]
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
          <ShoppingBag size={16} strokeWidth={1.8} />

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
