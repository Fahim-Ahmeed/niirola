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
   *
   * Variant images থাকলে → Variant images
   * না থাকলে → Product images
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
          items-center
          justify-center
          rounded-2xl
          bg-[#F1F3EF]
          text-sm
          text-[#6F8075]
        "
      >
        No image available
      </div>
    );
  }

  const selectedImage = galleryImages[selectedImageIndex] ?? galleryImages[0];

  /*
   * ----------------------------------------------------
   * UI
   * ----------------------------------------------------
   */

  return (
    <div className="flex flex-col gap-4">
      {/* ================================================
          MAIN IMAGE
      ================================================ */}

      <div
        className="
          relative
          aspect-square
          w-full
          overflow-hidden
          rounded-2xl
          bg-[#F1F3EF]
        "
      >
        <Image
          src={selectedImage.url}
          alt={selectedImage.alt ?? productName}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
          loading="eager"
        />
      </div>

      {/* ================================================
          THUMBNAILS
      ================================================ */}

      {galleryImages.length > 1 && (
        <div
          className="
            flex
            gap-3
            overflow-x-auto
            pb-1
          "
        >
          {galleryImages.map((image, index) => {
            const isSelected = index === selectedImageIndex;

            return (
              <button
                key={`${image.url}-${index}`}
                type="button"
                onClick={() => setSelectedImageIndex(index)}
                aria-label={`View image ${index + 1}`}
                className={`
                  relative
                  h-20
                  w-20
                  shrink-0
                  overflow-hidden
                  rounded-xl
                  border-2
                  bg-[#F1F3EF]
                  transition-all
                  duration-200
                  sm:h-24
                  sm:w-24
                  ${isSelected ? "border-[#2F6B4F]" : "border-transparent hover:border-[#B7C2BA]"}
                `}
              >
                <Image
                  src={image.url}
                  alt={image.alt ?? `${productName} ${index + 1}`}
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
