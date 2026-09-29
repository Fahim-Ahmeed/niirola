"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, ShoppingCart, Trash2 } from "lucide-react";
import { useState } from "react";

import { useToast } from "@/components/ui/hooks/useToast";
import { useCart } from "@/features/cart/hooks/useCart";
import type { WishlistItem as WishlistItemType } from "@/features/wishlist/types/wishlist.types";

interface WishlistItemProps {
  item: WishlistItemType;
  onRemove: (variantId: string) => Promise<unknown>;
  isRemoving?: boolean;
}

export default function WishlistItem({ item, onRemove, isRemoving = false }: WishlistItemProps) {
  const { product, variant } = item;

  const { addToCart, items: cartItems, isAddingToCart } = useCart();

  const [addToCartError, setAddToCartError] = useState<string | null>(null);

  const toast = useToast();

  const primaryImage =
    variant.images?.find((image) => image.isPrimary)?.url ??
    variant.images?.[0]?.url ??
    product.images?.find((image) => image.isPrimary)?.url ??
    product.images?.[0]?.url;

  const isAvailable = product.status === "active" && variant.isActive;

  const isOutOfStock = variant.stockQuantity <= 0;

  /*
   * Cart now supports both PRODUCT and BUNDLE items.
   *
   * Wishlist items are always PRODUCT items, so only
   * inspect variant when the cart item type is PRODUCT.
   */
  const isInCart = cartItems.some(
    (cartItem) => cartItem.type === "PRODUCT" && cartItem.variant._id === variant._id
  );

  const hasDiscount =
    typeof variant.discountPrice === "number" && variant.discountPrice < variant.price;

  const displayPrice =
    hasDiscount && variant.discountPrice !== undefined ? variant.discountPrice : variant.price;

  const handleAddToCart = async () => {
    if (isAddingToCart || isInCart || !isAvailable || isOutOfStock) {
      return;
    }

    setAddToCartError(null);

    try {
      await addToCart({
        type: "PRODUCT",
        productId: product._id,
        variantId: variant._id,
        quantity: 1,
      });

      toast.success("Item added to your cart.", {
        description: product.name,
      });
    } catch (error: unknown) {
      console.error("FAILED TO ADD WISHLIST ITEM TO CART:", error);

      setAddToCartError("Failed to add this item to your cart.");

      toast.error("Failed to add this item to your cart.", {
        description: "Please try again in a moment.",
      });
    }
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
      {/* Product Image */}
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

      {/* Product Information */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {/* Brand */}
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

            {/* Product Name */}
            <Link
              href={`/product/${product.slug}`}
              className="
                mt-1
                line-clamp-2
                block
                text-sm
                font-semibold
                text-[var(--color-text)]
                transition-colors
                hover:text-[var(--color-primary)]
                sm:text-base
              "
            >
              {product.name}
            </Link>

            {/* Variant Information */}
            <div className="mt-2 space-y-1">
              {variant.sku && <p className="text-xs text-[#7A8A80]">SKU: {variant.sku}</p>}

              {variant.attributes && Object.keys(variant.attributes).length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(variant.attributes).map(([key, value]) => (
                    <span
                      key={key}
                      className="
                            rounded-md
                            bg-[#F3F6F3]
                            px-2
                            py-1
                            text-[11px]
                            font-medium
                            text-[#596A60]
                          "
                    >
                      {key}: {String(value)}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Price */}
            <div className="mt-2 flex items-center gap-2">
              <span className="text-sm font-semibold text-[var(--color-primary)]">
                ৳{displayPrice.toLocaleString("en-BD")}
              </span>

              {hasDiscount && (
                <span className="text-xs text-[#7A8A80] line-through">
                  ৳{variant.price.toLocaleString("en-BD")}
                </span>
              )}
            </div>

            {/* Availability */}
            {!isAvailable && (
              <p className="mt-2 text-xs font-medium text-[#B64A4A]">Currently unavailable</p>
            )}
          </div>

          {/* Remove */}
          <button
            type="button"
            onClick={() => void onRemove(variant._id)}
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

        {/* Bottom Actions */}
        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-center gap-3">
            {/* Stock Status */}
            <span
              className={
                isAvailable
                  ? "text-xs font-medium text-[#2E7D32]"
                  : "text-xs font-medium text-[#B64A4A]"
              }
            >
              {isAvailable ? (isOutOfStock ? "Out of stock" : "Available") : "Unavailable"}
            </span>

            {/* Add to Cart */}
            {isAvailable && !isOutOfStock && (
              <>
                {isInCart ? (
                  <Link
                    href="/cart"
                    className="
                      inline-flex
                      items-center
                      gap-1.5
                      rounded-lg
                      bg-[#E8F1EC]
                      px-3
                      py-2
                      text-xs
                      font-medium
                      text-[var(--color-primary)]
                      transition-colors
                      hover:bg-[#DCEBE2]
                    "
                  >
                    <Check size={14} strokeWidth={2} />
                    In Cart
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleAddToCart()}
                    disabled={isAddingToCart}
                    className="
                      inline-flex
                      items-center
                      gap-1.5
                      rounded-lg
                      bg-[var(--color-primary)]
                      px-3
                      py-2
                      text-xs
                      font-medium
                      text-white
                      transition-colors
                      hover:bg-[var(--color-secondary)]
                      disabled:cursor-not-allowed
                      disabled:opacity-70
                    "
                  >
                    {isAddingToCart ? (
                      <>
                        <ShoppingCart size={14} strokeWidth={1.8} className="animate-pulse" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <ShoppingCart size={14} strokeWidth={1.8} />
                        Add to Cart
                      </>
                    )}
                  </button>
                )}
              </>
            )}
          </div>

          {/* Add to Cart Error */}
          {addToCartError && (
            <p className="mt-2 text-xs font-medium text-[#B64A4A]">{addToCartError}</p>
          )}
        </div>
      </div>
    </article>
  );
}
