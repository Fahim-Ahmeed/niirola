"use client";

import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";

import type { WishlistProduct } from "@/features/wishlist/types/wishlist.types";

interface WishlistItemProps {
  product: WishlistProduct;
  onRemove: (productId: string) => Promise<unknown>;
  isRemoving?: boolean;
}

export default function WishlistItem({ product, onRemove, isRemoving = false }: WishlistItemProps) {
  const primaryImage =
    product.images?.find((image) => image.isPrimary)?.url ?? product.images?.[0]?.url;

  return (
    <article
      className="
        flex
        gap-4
        border-b
        border-[#E8ECE8]
        py-5
        first:pt-0
        last:border-b-0
      "
    >
      {/* ==========================================
          PRODUCT IMAGE
      ========================================== */}

      <Link
        href={`/product/${product.slug}`}
        className="
          relative
          h-24
          w-24
          shrink-0
          overflow-hidden
          rounded-xl
          bg-[#F8F3EF]
          sm:h-28
          sm:w-28
        "
      >
        {primaryImage ? (
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            sizes="112px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-2 text-center">
            <span className="text-xs text-[#7A8A80]">No image</span>
          </div>
        )}
      </Link>

      {/* ==========================================
          PRODUCT INFORMATION
      ========================================== */}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {product.brand?.name && (
              <p
                className="
                  text-[11px]
                  font-medium
                  uppercase
                  tracking-[0.14em]
                  text-[#6F8075]
                "
              >
                {product.brand.name}
              </p>
            )}

            <Link
              href={`/product/${product.slug}`}
              className="
                mt-1
                line-clamp-2
                block
                text-sm
                font-semibold
                text-[#1F2923]
                transition-colors
                hover:text-[#2F6B4F]
                sm:text-base
              "
            >
              {product.name}
            </Link>

            {!product.isActive && (
              <p className="mt-2 text-xs font-medium text-[#B64A4A]">Currently unavailable</p>
            )}
          </div>

          {/* ======================================
              REMOVE
          ====================================== */}

          <button
            type="button"
            onClick={() => void onRemove(product._id)}
            disabled={isRemoving}
            aria-label={`Remove ${product.name} from wishlist`}
            className="
              shrink-0
              rounded-lg
              p-2
              text-[#8A9890]
              transition-colors
              hover:bg-[#F8F3EF]
              hover:text-[#B64A4A]
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            <Trash2 size={17} strokeWidth={1.7} />
          </button>
        </div>

        {/* ==========================================
            STATUS
        ========================================== */}

        <div className="mt-auto pt-4">
          <span
            className={
              product.isActive
                ? "text-xs font-medium text-[#2E7D32]"
                : "text-xs font-medium text-[#B64A4A]"
            }
          >
            {product.isActive ? "Available" : "Unavailable"}
          </span>
        </div>
      </div>
    </article>
  );
}
