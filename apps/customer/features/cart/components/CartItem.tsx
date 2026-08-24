"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";

import type { CartItem as CartItemType } from "@/features/cart/types/cart.types";

interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (variantId: string, quantity: number) => Promise<unknown>;
  onRemove: (variantId: string) => Promise<unknown>;
  isUpdating?: boolean;
  isRemoving?: boolean;
}

export default function CartItem({
  item,
  onUpdateQuantity,
  onRemove,
  isUpdating = false,
  isRemoving = false,
}: CartItemProps) {
  const { product, variant, quantity } = item;

  const regularPrice = variant.price;

  const salePrice =
    variant.discountPrice != null && variant.discountPrice < regularPrice
      ? variant.discountPrice
      : regularPrice;

  const itemTotal = salePrice * quantity;

  const primaryImage =
    variant.images?.find((image) => image.isPrimary)?.url ??
    product.images?.find((image) => image.isPrimary)?.url ??
    product.images?.[0]?.url;

  const isOutOfStock = variant.stockQuantity <= 0;

  const decreaseQuantity = () => {
    if (quantity <= 1 || isUpdating || isRemoving) return;

    void onUpdateQuantity(variant._id, quantity - 1);
  };

  const increaseQuantity = () => {
    if (quantity >= variant.stockQuantity || isUpdating || isRemoving || isOutOfStock) {
      return;
    }

    void onUpdateQuantity(variant._id, quantity + 1);
  };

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
            <Link
              href={`/product/${product.slug}`}
              className="
                line-clamp-2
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

            {/* SKU */}

            <p className="mt-1 text-xs text-[#7A8A80]">SKU: {variant.sku}</p>

            {/* Variant Attributes */}

            {Object.keys(variant.attributes).length > 0 && (
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                {Object.entries(variant.attributes).map(([key, value]) => (
                  <span key={key} className="text-xs text-[#64766A]">
                    <span className="capitalize">{key}</span>:{" "}
                    <span className="font-medium text-[#334139]">{value}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Remove */}

          <button
            type="button"
            onClick={() => void onRemove(variant._id)}
            disabled={isRemoving || isUpdating}
            aria-label={`Remove ${product.name}`}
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
            PRICE + QUANTITY + TOTAL
        ========================================== */}

        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-4">
          {/* Price */}

          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[#2F6B4F]">
                ৳{salePrice.toLocaleString("en-BD")}
              </span>

              {salePrice < regularPrice && (
                <span className="text-xs text-[#7A8A80] line-through">
                  ৳{regularPrice.toLocaleString("en-BD")}
                </span>
              )}
            </div>

            <p className="mt-1 text-xs text-[#7A8A80]">
              Total: ৳{itemTotal.toLocaleString("en-BD")}
            </p>
          </div>

          {/* Quantity */}

          <div
            className="
              flex
              overflow-hidden
              rounded-lg
              border
              border-[#D4DCD6]
              bg-white
            "
          >
            <button
              type="button"
              onClick={decreaseQuantity}
              disabled={quantity <= 1 || isUpdating || isRemoving}
              aria-label="Decrease quantity"
              className="
                flex
                h-9
                w-9
                items-center
                justify-center
                text-[#334139]
                transition-colors
                hover:bg-[#F3F6F4]
                disabled:cursor-not-allowed
                disabled:text-[#B7C1BB]
              "
            >
              <Minus size={14} strokeWidth={1.8} />
            </button>

            <span
              aria-live="polite"
              className="
                flex
                h-9
                min-w-10
                items-center
                justify-center
                border-x
                border-[#D4DCD6]
                px-2
                text-sm
                font-semibold
                text-[#334139]
              "
            >
              {isUpdating ? "..." : quantity}
            </span>

            <button
              type="button"
              onClick={increaseQuantity}
              disabled={
                quantity >= variant.stockQuantity || isUpdating || isRemoving || isOutOfStock
              }
              aria-label="Increase quantity"
              className="
                flex
                h-9
                w-9
                items-center
                justify-center
                text-[#334139]
                transition-colors
                hover:bg-[#F3F6F4]
                disabled:cursor-not-allowed
                disabled:text-[#B7C1BB]
              "
            >
              <Plus size={14} strokeWidth={1.8} />
            </button>
          </div>
        </div>

        {/* Stock warning */}

        {quantity >= variant.stockQuantity && variant.stockQuantity > 0 && (
          <p className="mt-2 text-right text-[11px] text-[#A98955]">
            Maximum available quantity reached
          </p>
        )}
      </div>
    </article>
  );
}
