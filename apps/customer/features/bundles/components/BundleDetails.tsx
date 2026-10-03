"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import BundleDescriptionAccordion from "./BundleDescriptionAccordion";

import type { Bundle } from "@/features/bundles/types/bundle.types";
import { useBundleCartAction } from "@/features/bundles/hooks/useBundleCartAction";
import { useCart } from "@/features/cart/hooks/useCart";

interface BundleDetailsProps {
  bundle: Bundle;
}

export default function BundleDetails({ bundle }: BundleDetailsProps) {
  const { isAuthLoading } = useCart();

  const { handleAddToCart: addBundleToCart, isAddingToCart } = useBundleCartAction();

  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  /* =====================================================
     APPEARANCE
  ===================================================== */

  const appearance = bundle.appearance;

  const titleColor = appearance?.titleColor ?? "var(--color-text)";

  const descriptionColor = appearance?.descriptionColor ?? "#6F8075";

  const priceColor = appearance?.priceColor ?? "var(--color-primary)";

  const discountPriceColor = appearance?.discountPriceColor ?? "#6F8075";

  const buttonBackgroundColor = appearance?.buttonBackgroundColor ?? "var(--color-button)";

  const buttonTextColor = appearance?.buttonTextColor ?? "#FFFFFF";

  /* =====================================================
     IMAGES
  ===================================================== */

  const images = bundle.images ?? [];

  const activeImageIndex = images.length > 0 ? Math.min(selectedImageIndex, images.length - 1) : 0;

  const activeImage = images[activeImageIndex];

  /* =====================================================
     PRICE
  ===================================================== */

  const hasDiscount = bundle.sellingPrice < bundle.regularPrice;

  const discountPercentage =
    bundle.regularPrice > 0 && hasDiscount
      ? Math.round(((bundle.regularPrice - bundle.sellingPrice) / bundle.regularPrice) * 100)
      : 0;

  /* =====================================================
     BUNDLE AVAILABILITY
  ===================================================== */

  const availableQuantity = useMemo(() => {
    if (bundle.items.length === 0) {
      return 0;
    }

    return bundle.items.reduce((available, item) => {
      const variant = item.productVariant;

      if (!variant || !variant.isActive || item.quantity <= 0) {
        return 0;
      }

      const bundleStock = Math.floor(variant.stockQuantity / item.quantity);

      return Math.min(available, bundleStock);
    }, Number.MAX_SAFE_INTEGER);
  }, [bundle.items]);

  const isOutOfStock = availableQuantity <= 0;

  /* =====================================================
     QUANTITY
  ===================================================== */

  const decreaseQuantity = () => {
    setQuantity((currentQuantity) => Math.max(currentQuantity - 1, 1));
  };

  const increaseQuantity = () => {
    setQuantity((currentQuantity) => Math.min(currentQuantity + 1, availableQuantity));
  };

  /* =====================================================
     ADD TO CART
  ===================================================== */

  const handleAddToCart = async () => {
    if (isOutOfStock || isAddingToCart || isAuthLoading) {
      return;
    }

    await addBundleToCart({
      bundleId: bundle._id,
      quantity,
    });
  };

  /* =====================================================
     UI
  ===================================================== */

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* =================================================
            BUNDLE GALLERY
        ================================================= */}

        <div className="min-w-0">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-[var(--color-background)]">
            {activeImage ? (
              <Image
                src={activeImage.url}
                alt={activeImage.alt ?? bundle.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div
                className="
                  flex
                  h-full
                  items-center
                  justify-center
                  text-sm
                "
                style={{
                  color: descriptionColor,
                }}
              >
                No image available
              </div>
            )}

            {hasDiscount && (
              <span
                className="
                  absolute
                  left-4
                  top-4
                  z-10
                  rounded-md
                  bg-[var(--color-primary)]
                  px-3
                  py-1.5
                  text-xs
                  font-semibold
                  text-white
                "
              >
                {discountPercentage}% OFF
              </span>
            )}

            <span
              className="
                absolute
                right-4
                top-4
                z-10
                rounded-md
                bg-[#B9827D]
                px-3
                py-1.5
                text-xs
                font-semibold
                uppercase
                tracking-[0.12em]
                text-white
              "
            >
              Bundle
            </span>
          </div>

          {/* =================================================
              THUMBNAILS
          ================================================= */}

          {images.length > 1 && (
            <div className="mt-4 grid grid-cols-5 gap-3 sm:grid-cols-6">
              {images.map((image, index) => (
                <button
                  key={`${image.mediaId}-${index}`}
                  type="button"
                  onClick={() => setSelectedImageIndex(index)}
                  className={`
                    relative
                    aspect-square
                    overflow-hidden
                    rounded-xl
                    border
                    bg-[var(--color-background)]
                    transition-all
                    duration-200
                    ${
                      activeImageIndex === index
                        ? "border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/15"
                        : "border-[#E8ECE8] hover:border-[#B8C8BD]"
                    }
                  `}
                  aria-label={`View bundle image ${index + 1}`}
                >
                  <Image
                    src={image.url}
                    alt={image.alt ?? bundle.name}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* =================================================
            BUNDLE INFORMATION
        ================================================= */}

        <div className="flex min-w-0 flex-col">
          {/* =================================================
              BUNDLE NAME
          ================================================= */}

          <h1
            className="
              font-['Plus_Jakarta_Sans']
              text-2xl
              font-semibold
              leading-tight
              sm:text-3xl
            "
            style={{
              color: titleColor,
            }}
          >
            {bundle.name}
          </h1>

          {/* =================================================
              SKU
          ================================================= */}

          <p
            className="
              mt-2
              text-xs
              uppercase
              tracking-[0.14em]
            "
            style={{
              color: descriptionColor,
            }}
          >
            SKU: {bundle.sku}
          </p>

          {/* =================================================
              PRICE
          ================================================= */}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span
              className="text-2xl font-semibold"
              style={{
                color: priceColor,
              }}
            >
              ৳{bundle.sellingPrice.toLocaleString("en-BD")}
            </span>

            {hasDiscount && (
              <span
                className="text-sm line-through"
                style={{
                  color: discountPriceColor,
                }}
              >
                ৳{bundle.regularPrice.toLocaleString("en-BD")}
              </span>
            )}

            {hasDiscount && (
              <span
                className="
                  rounded-md
                  bg-[var(--color-primary)]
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

          {/* =================================================
              AVAILABILITY
          ================================================= */}

          <div className="mt-6 border-y border-[#E8ECE8] py-4">
            <div className="flex items-center justify-between gap-4 text-sm">
              <span
                style={{
                  color: descriptionColor,
                }}
              >
                Availability
              </span>

              <span
                className={
                  isOutOfStock ? "font-medium text-[#D32F2F]" : "font-medium text-[#2E7D32]"
                }
              >
                {isOutOfStock
                  ? "Out of stock"
                  : `${availableQuantity} bundle${availableQuantity === 1 ? "" : "s"} available`}
              </span>
            </div>
          </div>

          {/* =================================================
              BUNDLE CONTENTS
          ================================================= */}

          <div className="mt-7">
            <h2
              className="
                font-['Plus_Jakarta_Sans']
                text-lg
                font-semibold
              "
              style={{
                color: titleColor,
              }}
            >
              What&apos;s included
            </h2>

            <div className="mt-4 divide-y divide-[#E8ECE8] rounded-2xl border border-[#E8ECE8]">
              {bundle.items.map((item) => {
                const variant = item.productVariant;

                const product = variant?.product;

                if (!variant) {
                  return null;
                }

                return (
                  <div key={variant._id} className="flex items-center gap-4 p-4">
                    {/* ITEM IMAGE */}

                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[var(--color-background)]">
                      {product?.images?.[0]?.url ? (
                        <Image
                          src={product.images[0].url}
                          alt={product.images[0].alt ?? product.name ?? variant.sku}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      ) : (
                        <div
                          className="
                            flex
                            h-full
                            items-center
                            justify-center
                            text-[10px]
                          "
                          style={{
                            color: descriptionColor,
                          }}
                        >
                          No image
                        </div>
                      )}
                    </div>

                    {/* ITEM INFORMATION */}

                    <div className="min-w-0 flex-1">
                      {product?.slug ? (
                        <Link
                          href={`/product/${product.slug}`}
                          className="
                            line-clamp-2
                            text-sm
                            font-medium
                            transition-colors
                            hover:opacity-80
                          "
                          style={{
                            color: titleColor,
                          }}
                        >
                          {product.name}
                        </Link>
                      ) : (
                        <p
                          className="
                            line-clamp-2
                            text-sm
                            font-medium
                          "
                          style={{
                            color: titleColor,
                          }}
                        >
                          {variant.sku}
                        </p>
                      )}

                      <p
                        className="mt-1 text-xs"
                        style={{
                          color: descriptionColor,
                        }}
                      >
                        {variant.sku}
                      </p>
                    </div>

                    {/* ITEM QUANTITY */}

                    <div className="shrink-0 text-right">
                      <p
                        className="text-sm font-medium"
                        style={{
                          color: titleColor,
                        }}
                      >
                        × {item.quantity}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* =================================================
              QUANTITY
          ================================================= */}

          {!isOutOfStock && (
            <div className="mt-7">
              <p
                className="mb-2 text-sm font-medium"
                style={{
                  color: titleColor,
                }}
              >
                Quantity
              </p>

              <div className="flex w-fit items-center overflow-hidden rounded-xl border border-[#DDE5DF]">
                <button
                  type="button"
                  onClick={decreaseQuantity}
                  disabled={quantity <= 1 || isAddingToCart}
                  className="
                    flex
                    h-11
                    w-11
                    cursor-pointer
                    items-center
                    justify-center
                    text-lg
                    text-[#334139]
                    transition-colors
                    hover:bg-[#F1F5F2]
                    disabled:cursor-not-allowed
                    disabled:opacity-40
                  "
                  aria-label="Decrease quantity"
                >
                  −
                </button>

                <span
                  className="
                    flex
                    h-11
                    min-w-12
                    items-center
                    justify-center
                    border-x
                    border-[#DDE5DF]
                    px-3
                    text-sm
                    font-medium
                  "
                  style={{
                    color: titleColor,
                  }}
                >
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={increaseQuantity}
                  disabled={quantity >= availableQuantity || isAddingToCart}
                  className="
                    flex
                    h-11
                    w-11
                    cursor-pointer
                    items-center
                    justify-center
                    text-lg
                    text-[#334139]
                    transition-colors
                    hover:bg-[#F1F5F2]
                    disabled:cursor-not-allowed
                    disabled:opacity-40
                  "
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>
          )}

          {/* =================================================
              ADD TO CART
          ================================================= */}

          <button
            type="button"
            disabled={isOutOfStock || isAddingToCart || isAuthLoading}
            onClick={handleAddToCart}
            className="
              mt-6
              flex
              w-full
              cursor-pointer
              items-center
              justify-center
              rounded-xl
              border
              px-4
              py-3
              text-sm
              font-medium
              transition-all
              duration-250
              hover:opacity-90
              hover:shadow-[0_6px_12px_rgba(15,23,42,0.10)]
              disabled:cursor-not-allowed
              disabled:border-[#D4DCD6]
              disabled:bg-[#E6EBE7]
              disabled:text-[#6F8075]
              disabled:shadow-none
            "
            style={{
              borderColor: buttonBackgroundColor,
              backgroundColor: buttonBackgroundColor,
              color: buttonTextColor,
            }}
          >
            {isOutOfStock
              ? "Out of Stock"
              : isAuthLoading
                ? "Checking..."
                : isAddingToCart
                  ? "Adding..."
                  : "Add Bundle to Cart"}
          </button>

          {!isOutOfStock && (
            <p
              className="
                mt-3
                text-xs
                leading-5
              "
              style={{
                color: descriptionColor,
              }}
            >
              This bundle contains the products and quantities shown above.
            </p>
          )}
        </div>
      </div>

      {/* =====================================================
          BUNDLE DETAILS
      ===================================================== */}

      {bundle.description && (
        <BundleDescriptionAccordion
          description={bundle.description}
          titleColor={titleColor}
          descriptionColor={descriptionColor}
        />
      )}
    </section>
  );
}
