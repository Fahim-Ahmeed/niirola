"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

import type { ProductImage } from "@/features/products/types/product.types";

interface ProductGalleryProps {
  productImages: ProductImage[];
  variantImages?: ProductImage[];
  productName: string;
}

export default function ProductGallery({
  productImages,
  variantImages = [],
  productName,
}: ProductGalleryProps) {
  /*
   * ----------------------------------------------------
   * IMAGE SOURCE
   * ----------------------------------------------------
   */

  const galleryImages = useMemo(() => {
    return variantImages.length > 0 ? variantImages : productImages;
  }, [variantImages, productImages]);

  /*
   * ----------------------------------------------------
   * SELECTED IMAGE
   * ----------------------------------------------------
   */

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  /*
   * ----------------------------------------------------
   * SAFE SELECTED INDEX
   * ----------------------------------------------------
   */

  const safeSelectedImageIndex = selectedImageIndex < galleryImages.length ? selectedImageIndex : 0;

  /*
   * ----------------------------------------------------
   * FALLBACK
   * ----------------------------------------------------
   */

  if (galleryImages.length === 0) {
    return (
      <div
        className="
          flex
          aspect-square
          w-full
          min-w-0
          max-w-full
          items-center
          justify-center
          overflow-hidden
          rounded-2xl
          bg-white
          text-sm
          text-[#6F8075]
        "
      >
        No image available
      </div>
    );
  }

  const selectedImage = galleryImages[safeSelectedImageIndex];

  /*
   * ----------------------------------------------------
   * UI
   * ----------------------------------------------------
   */

  return (
    <div className="flex w-full min-w-0 max-w-full flex-col gap-4">
      {/* ================================================
          MAIN IMAGE
      ================================================ */}

      <div
        className="
          relative
          aspect-square
          w-full
          min-w-0
          max-w-full
          overflow-hidden
          rounded-2xl
          bg-white
        "
      >
        <Image
          src={selectedImage.url}
          alt={selectedImage.alt ?? productName}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="max-w-full object-contain"
          priority
        />
      </div>

      {/* ================================================
          THUMBNAILS
      ================================================ */}

      {galleryImages.length > 1 && (
        <div
          className="
            flex
            w-full
            min-w-0
            max-w-full
            gap-3
            overflow-x-auto
            overflow-y-hidden
            pb-1
            scrollbar-thin
          "
          aria-label="Product images"
        >
          {galleryImages.map((image, index) => {
            const isSelected = index === safeSelectedImageIndex;

            return (
              <button
                key={`${image.url}-${index}`}
                type="button"
                onClick={() => setSelectedImageIndex(index)}
                aria-label={`View ${productName} image ${index + 1}`}
                aria-current={isSelected ? "true" : undefined}
                className={`
                  relative
                  h-20
                  w-20
                  shrink-0
                  overflow-hidden
                  rounded-xl
                  border-2
                  bg-[var(--color-background)]
                  transition-all
                  duration-200
                  focus:outline-none
                  focus:ring-2
                  focus:ring-[var(--color-primary)]/30
                  focus:ring-offset-2
                  sm:h-24
                  sm:w-24
                  ${
                    isSelected
                      ? "border-[var(--color-primary)]"
                      : "border-transparent hover:border-[#B7C2BA]"
                  }
                `}
              >
                <Image
                  src={image.url}
                  alt={image.alt ?? `${productName} image ${index + 1}`}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
