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
          overflow-hidden
          rounded-2xl
          bg-white
          shadow-2xl

          sm:h-auto
          sm:max-h-[78vh]
          sm:w-[88vw]

          md:w-[76vw]

          lg:w-[68vw]

          xl:w-[64vw]
          xl:max-w-4xl
        "
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="
            absolute
            right-3
            top-3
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

        <div
          className="
            grid
            h-full
            w-full
            overflow-y-auto

            md:grid-cols-2
            md:overflow-hidden
          "
        >
          {/* Product Image */}
          <div
            className="
              relative
              aspect-square
              w-full
              shrink-0
              overflow-hidden
              bg-[#FAFAFA]

              md:aspect-auto
              md:min-h-[420px]
            "
          >
            <Image
              src={primaryImage}
              alt={imageAlt}
              fill
              sizes="
                (max-width: 640px) 65vw,
                (max-width: 768px) 88vw,
                (max-width: 1024px) 76vw,
                (max-width: 1280px) 68vw,
                50vw
              "
              className="object-cover"
            />
          </div>

          {/* Product Information */}
          <div
            className="
              flex
              flex-col
              p-5
              sm:p-7
              md:min-h-0
              md:overflow-y-auto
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
                mt-2
                text-xl
                font-semibold
                leading-7
                text-[var(--color-text)]
              "
            >
              {product.name}
            </h2>

            <div className="mt-3">
              <ProductRating
                rating={product.rating?.average ?? 0}
                reviewCount={product.rating?.count ?? 0}
              />
            </div>

            <div className="mt-4">
              <ProductPrice variant={variant} />
            </div>

            <div className="mt-3">
              <ProductAttributes attributes={variant?.attributes ?? {}} />
            </div>

            {product.shortDescription && (
              <div
                className="
                  mt-4
                  line-clamp-3
                  text-sm
                  leading-6
                  text-[#64766A]
                "
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(product.shortDescription),
                }}
              />
            )}

            {isOutOfStock && (
              <p
                className="
                  mt-4
                  rounded-lg
                  bg-[#F3F5F3]
                  px-3
                  py-2
                  text-center
                  text-sm
                  font-medium
                  text-[#6F8075]
                "
              >
                Out of Stock
              </p>
            )}

            <div className="mt-6 flex gap-3">
              {variant && (
                <WishlistButton
                  productId={product._id}
                  variantId={variant._id}
                  className="
                    flex
                    h-11
                    w-11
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
                  "
                />
              )}

              <button
                type="button"
                disabled={isOutOfStock || isAuthLoading || (isAddingToCart && !isInCart)}
                onClick={handleCartAction}
                className="
                  flex
                  min-h-11
                  flex-1
                  items-center
                  justify-center
                  rounded-xl
                  bg-[var(--color-button)]
                  px-4
                  text-sm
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

            <Link
              href={`/product/${product.slug}`}
              onClick={onClose}
              className="
                mt-3
                text-center
                text-sm
                font-medium
                text-[var(--color-primary)]
                transition
                hover:underline
                focus:outline-none
                focus:ring-2
                focus:ring-[var(--color-primary)]
                focus:ring-offset-2
              "
            >
              View Full Product Details →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
