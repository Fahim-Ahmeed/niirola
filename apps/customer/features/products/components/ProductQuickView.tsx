"use client";

import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { sanitizeHtml } from "@/utils/sanitizeHtml";
import type { Product } from "@/features/products/types/product.types";

import ProductPrice from "./ProductPrice";
import ProductRating from "./ProductRating";
import ProductAttributes from "./ProductAttributes";
import WishlistButton from "@/features/wishlist/components/WishlistButton";
import { useProductCartAction } from "@/features/cart/hooks/useProductCartAction";

import { getProductImageAlt, getProductImageUrl } from "@/utils/images";

interface ProductQuickViewProps {
  product: Product;
  open: boolean;
  onClose: () => void;
}

export default function ProductQuickView({ product, open, onClose }: ProductQuickViewProps) {
  const router = useRouter();

  const { handleAddToCart, isProductInCart, isAddingToCart, isAuthLoading } =
    useProductCartAction();

  const variant = product.representativeVariant;

  const primaryImage = getProductImageUrl(product.images, variant?.images);

  const imageAlt = getProductImageAlt(product.images, variant?.images, product.name);

  const isOutOfStock = !variant || variant.stockQuantity <= 0;

  const isInCart = variant != null && isProductInCart(product._id, variant._id);

  if (!open) {
    return null;
  }

  const handleCartAction = async () => {
    if (!variant) {
      return;
    }

    if (isInCart) {
      onClose();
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
    <div
      className="
        fixed
        inset-0
        z-[100]
        flex
        items-center
        justify-center
        bg-black/50
        p-3
        backdrop-blur-sm
        sm:p-4
      "
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view of ${product.name}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="
          relative
          flex
          h-[65vh]
          max-h-[65vh]
          min-h-[360px]
          w-[65vw]
          flex-col
          overflow-hidden
          rounded-2xl
          bg-white
          shadow-2xl

          sm:h-auto
          sm:max-h-[78vh]
          sm:w-[88vw]

          md:grid
          md:grid-cols-2
          md:flex-none
          md:w-[76vw]

          lg:w-[68vw]

          xl:w-[64vw]
          xl:max-w-4xl
        "
      >
        {/* ---------------------------------------------------------------- */}
        {/* Close Button                                                     */}
        {/* ---------------------------------------------------------------- */}

        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="
            absolute
            right-3
            top-3
            z-30
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-full
            border
            border-[#E8ECE8]
            bg-white/95
            text-[#4A5B50]
            shadow-sm
            transition
            hover:scale-105
            hover:bg-white
            focus:outline-none
            focus:ring-2
            focus:ring-[var(--color-primary)]
            focus:ring-offset-2
          "
        >
          <X size={18} />
        </button>

        {/* ---------------------------------------------------------------- */}
        {/* Product Image                                                     */}
        {/* ---------------------------------------------------------------- */}

        <div
          className="
            relative
            h-[40%]
            min-h-0
            w-full
            shrink-0
            overflow-hidden
            bg-[#FAFAFA]

            md:h-auto
            md:min-h-[420px]
          "
        >
          <Image
            src={primaryImage}
            alt={imageAlt}
            fill
            sizes="
              (max-width: 640px) 65vw,
              (max-width: 768px) 65vw,
              (max-width: 1024px) 38vw,
              (max-width: 1280px) 34vw,
              32vw
            "
            className="object-cover"
          />
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* Product Information                                               */}
        {/* ---------------------------------------------------------------- */}

        <div
          className="
            min-h-0
            flex-1
            overflow-y-auto
            overscroll-contain
            p-4

            sm:p-6

            md:flex
            md:flex-col
            md:overflow-y-auto
            md:p-7
          "
        >
          {product.brand?.name && (
            <p
              className="
                text-[10px]
                font-medium
                uppercase
                tracking-[0.16em]
                text-[#6F8075]
              "
            >
              {product.brand.name}
            </p>
          )}

          <h2
            className="
              mt-1.5
              text-base
              font-semibold
              leading-6
              text-[var(--color-text)]

              sm:text-xl
              sm:leading-7
            "
          >
            {product.name}
          </h2>

          {/* -------------------------------------------------------------- */}
          {/* Rating                                                          */}
          {/* -------------------------------------------------------------- */}

          <div className="mt-2.5 w-full max-w-full overflow-hidden">
            <ProductRating
              rating={product.rating?.average ?? 0}
              reviewCount={product.rating?.count ?? 0}
            />
          </div>

          {/* -------------------------------------------------------------- */}
          {/* Price                                                           */}
          {/* -------------------------------------------------------------- */}

          <div className="mt-3">
            <ProductPrice variant={variant} />
          </div>

          {/* -------------------------------------------------------------- */}
          {/* Attributes                                                      */}
          {/* -------------------------------------------------------------- */}

          <div className="mt-3 min-w-0">
            <ProductAttributes attributes={variant?.attributes ?? {}} />
          </div>

          {/* -------------------------------------------------------------- */}
          {/* Short Description                                               */}
          {/* -------------------------------------------------------------- */}

          {product.shortDescription && (
            <div
              className="
                mt-3
                line-clamp-3
                text-xs
                leading-5
                text-[#64766A]

                sm:mt-4
                sm:text-sm
                sm:leading-6
              "
              dangerouslySetInnerHTML={{
                __html: sanitizeHtml(product.shortDescription),
              }}
            />
          )}

          {/* -------------------------------------------------------------- */}
          {/* Stock Status                                                    */}
          {/* -------------------------------------------------------------- */}

          {isOutOfStock && (
            <p
              className="
                mt-3
                rounded-lg
                bg-[#F3F5F3]
                px-3
                py-2
                text-center
                text-xs
                font-medium
                text-[#6F8075]

                sm:mt-4
                sm:text-sm
              "
            >
              Out of Stock
            </p>
          )}

          {/* -------------------------------------------------------------- */}
          {/* Actions                                                         */}
          {/* -------------------------------------------------------------- */}

          <div className="mt-4 flex gap-2.5 sm:mt-6 sm:gap-3">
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
                  rounded-xl
                  border
                  border-[#DDE5DF]
                  bg-white
                  text-[#4A5B50]
                  transition
                  hover:bg-[#F6F8F6]
                  focus:outline-none
                  focus:ring-2
                  focus:ring-[var(--color-primary)]
                  focus:ring-offset-2

                  sm:h-11
                  sm:w-11
                "
              />
            )}

            <button
              type="button"
              disabled={isOutOfStock || isAuthLoading || (isAddingToCart && !isInCart)}
              onClick={handleCartAction}
              className="
                flex
                min-h-10
                min-w-0
                flex-1
                items-center
                justify-center
                rounded-xl
                bg-[var(--color-button)]
                px-3
                text-xs
                font-medium
                text-white
                transition
                hover:opacity-90
                focus:outline-none
                focus:ring-2
                focus:ring-[var(--color-primary)]
                focus:ring-offset-2
                disabled:cursor-not-allowed
                disabled:bg-[#E6EBE7]
                disabled:text-[#6F8075]

                sm:min-h-11
                sm:px-4
                sm:text-sm
              "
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

          {/* -------------------------------------------------------------- */}
          {/* Full Product Details                                            */}
          {/* -------------------------------------------------------------- */}

          <Link
            href={`/product/${product.slug}`}
            onClick={onClose}
            className="
              mt-2.5
              block
              text-center
              text-xs
              font-medium
              text-[var(--color-primary)]
              transition
              hover:underline
              focus:outline-none
              focus:ring-2
              focus:ring-[var(--color-primary)]
              focus:ring-offset-2

              sm:mt-3
              sm:text-sm
            "
          >
            View Full Product Details →
          </Link>
        </div>
      </div>
    </div>
  );
}
