"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import ProductRating from "./ProductRating";
import ProductVariantSelector from "./ProductVariantSelector";
import ProductGallery from "./ProductGallery";

import { useProductVariant } from "@/features/products/hooks/useProductVariant";
import type { ProductDetails as ProductDetailsType } from "@/features/products/types/product.types";

interface ProductDetailsProps {
  product: ProductDetailsType;
}

export default function ProductDetails({ product }: ProductDetailsProps) {
  const { variants, selectedVariant, selectedVariantId, selectAttribute } = useProductVariant(
    product.variants
  );

  const variant = selectedVariant;

  const regularPrice = variant?.price ?? 0;

  const salePrice =
    variant?.discountPrice !== undefined && variant.discountPrice < regularPrice
      ? variant.discountPrice
      : regularPrice;

  const hasDiscount = salePrice < regularPrice;

  const discountPercentage = hasDiscount
    ? Math.round(((regularPrice - salePrice) / regularPrice) * 100)
    : 0;

  const isOutOfStock = !variant || variant.stockQuantity <= 0;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* ============================================
            PRODUCT GALLERY
        ============================================ */}

        <ProductGallery
          key={variant?._id ?? "product-images"}
          productImages={product.images}
          variantImages={variant?.images}
          productName={product.name}
        />

        {/* ============================================
            PRODUCT INFORMATION
        ============================================ */}

        <div className="flex flex-col">
          {/* Brand */}

          {product.brand?.name && (
            <Link
              href={`/brands/${product.brand.slug}`}
              className="
                w-fit
                text-xs
                font-medium
                uppercase
                tracking-[0.18em]
                text-[#6F8075]
                transition-colors
                hover:text-[#2F6B4F]
              "
            >
              {product.brand.name}
            </Link>
          )}

          {/* Product Name */}

          <h1
            className="
              mt-2
              font-['Plus_Jakarta_Sans']
              text-2xl
              font-semibold
              leading-tight
              text-[#1F2923]
              sm:text-3xl
            "
          >
            {product.name}
          </h1>

          {/* Rating */}

          <div className="mt-3">
            <ProductRating
              rating={product.rating?.average ?? 0}
              reviewCount={product.rating?.count ?? 0}
            />
          </div>

          {/* Description */}

          {product.description && (
            <p
              className="
                mt-5
                max-w-xl
                text-sm
                leading-6
                text-[#64766A]
              "
            >
              {product.description}
            </p>
          )}

          {/* ==========================================
              PRICE
          ========================================== */}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span
              className="
                text-2xl
                font-semibold
                text-[#2F6B4F]
              "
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
              >
                ৳{regularPrice.toLocaleString("en-BD")}
              </span>
            )}

            {hasDiscount && (
              <span
                className="
                  rounded-md
                  bg-[#2F6B4F]
                  px-2.5
                  py-1
                  text-xs
                  font-semibold
                  text-white
                "
              >
                {discountPercentage}% OFF
              </span>
            )}
          </div>

          {/* ==========================================
              VARIANT SELECTOR
          ========================================== */}

          {variants.length > 0 && (
            <div className="mt-7">
              <ProductVariantSelector
                variants={variants}
                selectedVariantId={selectedVariantId}
                onSelect={selectAttribute}
              />
            </div>
          )}

          {/* ==========================================
              SELECTED VARIANT INFO
          ========================================== */}

          {variant && (
            <div className="mt-6 space-y-3 text-sm">
              <div className="flex items-center justify-between border-b border-[#E8ECE8] pb-2">
                <span className="text-[#6F8075]">SKU</span>

                <span className="font-medium text-[#334139]">{variant.sku}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#6F8075]">Availability</span>

                <span
                  className={
                    variant.stockQuantity > 0
                      ? "font-medium text-[#2E7D32]"
                      : "font-medium text-[#D32F2F]"
                  }
                >
                  {variant.stockQuantity > 0
                    ? `${variant.stockQuantity} available`
                    : "Out of stock"}
                </span>
              </div>
            </div>
          )}

          {/* ==========================================
              ADD TO CART
          ========================================== */}

          <button
            type="button"
            disabled={isOutOfStock}
            className="
              mt-7
              flex
              w-full
              items-center
              justify-center
              gap-2
              rounded-xl
              border
              border-[#2F6B4F]
              bg-[#2F6B4F]
              px-6
              py-3.5
              text-sm
              font-medium
              text-white
              transition-all
              duration-200
              hover:bg-[#24543E]
              disabled:cursor-not-allowed
              disabled:border-[#D4DCD6]
              disabled:bg-[#E6EBE7]
              disabled:text-[#6F8075]
              sm:w-auto
            "
          >
            <ShoppingBag size={18} strokeWidth={1.8} />

            {isOutOfStock ? "Out of Stock" : "Add to Cart"}
          </button>
        </div>
      </div>
    </section>
  );
}
