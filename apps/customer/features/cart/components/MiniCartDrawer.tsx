"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";

import { useCart } from "@/features/cart/hooks/useCart";
import type { CartBundleItem, CartItem, CartProductItem } from "@/features/cart/types/cart.types";

interface MiniCartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const isProductCartItem = (item: CartItem): item is CartProductItem => {
  return item.type === "PRODUCT" && item.variant != null;
};

const isBundleCartItem = (item: CartItem): item is CartBundleItem => {
  return item.type === "BUNDLE" && item.bundle != null;
};

export default function MiniCartDrawer({ isOpen, onClose }: MiniCartDrawerProps) {
  const {
    items,
    itemCount,
    subtotal,
    getItemPrice,
    getItemTotal,
    updateQuantity,
    removeItem,
    isUpdatingCartItem,
    isRemovingCartItem,
  } = useCart();

  /*
   * Close drawer with Escape key.
   */
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  /*
   * Prevent background page scrolling while drawer is open.
   */
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const originalOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleDecrease = async (item: CartItem) => {
    if (isUpdatingCartItem || isRemovingCartItem) {
      return;
    }

    if (isProductCartItem(item)) {
      const input = {
        type: "PRODUCT" as const,
        variantId: item.variant._id,
      };

      if (item.quantity <= 1) {
        await removeItem(input);
        return;
      }

      await updateQuantity(input, item.quantity - 1);
      return;
    }

    if (isBundleCartItem(item)) {
      const input = {
        type: "BUNDLE" as const,
        bundleId: item.bundle._id,
      };

      if (item.quantity <= 1) {
        await removeItem(input);
        return;
      }

      await updateQuantity(input, item.quantity - 1);
    }
  };

  const handleIncrease = async (item: CartItem) => {
    if (isUpdatingCartItem || isRemovingCartItem) {
      return;
    }

    if (isProductCartItem(item)) {
      await updateQuantity(
        {
          type: "PRODUCT" as const,
          variantId: item.variant._id,
        },
        item.quantity + 1
      );

      return;
    }

    if (isBundleCartItem(item)) {
      await updateQuantity(
        {
          type: "BUNDLE" as const,
          bundleId: item.bundle._id,
        },
        item.quantity + 1
      );
    }
  };

  const handleRemove = async (item: CartItem) => {
    if (isUpdatingCartItem || isRemovingCartItem) {
      return;
    }

    if (isProductCartItem(item)) {
      await removeItem({
        type: "PRODUCT" as const,
        variantId: item.variant._id,
      });

      return;
    }

    if (isBundleCartItem(item)) {
      await removeItem({
        type: "BUNDLE" as const,
        bundleId: item.bundle._id,
      });
    }
  };

  const formatPrice = (price: number) => {
    return `৳${price.toLocaleString("en-BD")}`;
  };

  const getItemDetails = (item: CartItem) => {
    if (isProductCartItem(item)) {
      const image =
        item.product.images?.find((image) => image.isPrimary)?.url ??
        item.product.images?.[0]?.url ??
        item.variant.images?.find((image) => image.isPrimary)?.url ??
        item.variant.images?.[0]?.url ??
        "";

      const imageAlt =
        item.product.images?.find((image) => image.isPrimary)?.alt ??
        item.product.images?.[0]?.alt ??
        item.product.name;

      return {
        name: item.product.name,
        subtitle: item.variant.sku,
        image,
        imageAlt,
        href: `/product/${item.product.slug}`,
        typeLabel: "Product",
      };
    }

    if (isBundleCartItem(item)) {
      const image =
        item.bundle.images?.find((image) => image.isPrimary)?.url ??
        item.bundle.images?.[0]?.url ??
        "";

      const imageAlt =
        item.bundle.images?.find((image) => image.isPrimary)?.alt ??
        item.bundle.images?.[0]?.alt ??
        item.bundle.name;

      return {
        name: item.bundle.name,
        subtitle: "Bundle",
        image,
        imageAlt,
        href: `/bundles/${item.bundle.slug}`,
        typeLabel: "Bundle",
      };
    }

    return null;
  };

  return (
    <>
      {/* =====================================================
          BACKDROP
      ===================================================== */}

      <div
        className="
          fixed
          inset-0
          z-[70]
          bg-black/35
          backdrop-blur-[2px]
          transition-opacity
        "
        aria-hidden="true"
        onClick={onClose}
      />

      {/* =====================================================
          DRAWER
      ===================================================== */}

      <aside
        className="
    fixed
    right-3
    bottom-3
    z-[80]
    flex
    h-[82dvh]
    w-[calc(100vw-1.5rem)]
    max-h-[680px]
    max-w-[420px]
    flex-col
    overflow-hidden
    rounded-2xl
    border
    border-[#E8F1EC]
    bg-white
    shadow-2xl

    sm:right-0
    sm:top-0
    sm:bottom-auto
    sm:h-dvh
    sm:w-full
    sm:max-h-none
    sm:rounded-none
    sm:rounded-l-2xl
    sm:border-y-0
    sm:border-r-0
  "
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
      >
        {/* =====================================================
            HEADER
        ===================================================== */}

        <div
          className="
            flex
            shrink-0
            items-center
            justify-between
            border-b
            border-[#E8F1EC]
            px-4
            py-3.5
            sm:px-6
            sm:py-4
          "
        >
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div
              className="
                flex
                h-9
                w-9
                items-center
                justify-center
                rounded-full
                bg-[#E8F1EC]
                text-[var(--color-primary)]
                sm:h-10
                sm:w-10
              "
            >
              <ShoppingBag size={18} strokeWidth={1.8} aria-hidden="true" />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-[var(--color-text)] sm:text-base">
                Your Cart
              </h2>

              <p className="mt-0.5 text-[11px] text-[#6F8075] sm:text-xs">
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="
              flex
              h-9
              w-9
              cursor-pointer
              items-center
              justify-center
              rounded-full
              text-[#6F8075]
              transition-colors
              hover:bg-[#E8F1EC]
              hover:text-[var(--color-text)]
            "
          >
            <X size={19} strokeWidth={1.8} />
          </button>
        </div>

        {/* =====================================================
            CART ITEMS
        ===================================================== */}

        <div className="min-h-0 flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-5 text-center sm:px-6">
              <div
                className="
                  flex
                  h-14
                  w-14
                  items-center
                  justify-center
                  rounded-full
                  bg-[#E8F1EC]
                  text-[var(--color-primary)]
                  sm:h-16
                  sm:w-16
                "
              >
                <ShoppingBag size={25} strokeWidth={1.5} className="sm:hidden" />

                <ShoppingBag size={27} strokeWidth={1.5} className="hidden sm:block" />
              </div>

              <h3 className="mt-4 text-sm font-semibold text-[var(--color-text)] sm:text-base">
                Your cart is empty
              </h3>

              <p className="mt-2 max-w-xs text-xs leading-5 text-[#6F8075] sm:text-sm sm:leading-6">
                Add some products or bundles to your cart and they will appear here.
              </p>

              <button
                type="button"
                onClick={onClose}
                className="
                  mt-5
                  cursor-pointer
                  rounded-xl
                  border
                  border-[var(--color-primary)]
                  px-4
                  py-2.5
                  text-xs
                  font-medium
                  text-[var(--color-primary)]
                  transition-colors
                  hover:bg-[#E8F1EC]
                  sm:px-5
                  sm:text-sm
                "
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E8F1EC]">
              {items.map((item) => {
                const details = getItemDetails(item);

                if (!details) {
                  return null;
                }

                const itemPrice = getItemPrice(item);
                const itemTotal = getItemTotal(item);

                const isBusy = isUpdatingCartItem || isRemovingCartItem;

                return (
                  <div
                    key={
                      isProductCartItem(item)
                        ? `${item.type}-${item.product._id}-${item.variant._id}`
                        : `${item.type}-${item.bundle._id}`
                    }
                    className="
                      px-3.5
                      py-3.5
                      transition-colors
                      hover:bg-[#FCFDFC]
                      sm:px-6
                      sm:py-4
                    "
                  >
                    <div className="flex gap-3 sm:gap-3.5">
                      {/* Product / Bundle Image */}

                      <Link
                        href={details.href}
                        onClick={onClose}
                        className="
                          relative
                          h-[68px]
                          w-[68px]
                          shrink-0
                          overflow-hidden
                          rounded-xl
                          bg-[var(--color-background)]
                          sm:h-[76px]
                          sm:w-[76px]
                        "
                      >
                        {details.image ? (
                          <Image
                            src={details.image}
                            alt={details.imageAlt}
                            fill
                            sizes="(max-width: 639px) 68px, 76px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[10px] text-[#7A8A80]">
                            No image
                          </div>
                        )}
                      </Link>

                      {/* Details */}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-1.5 sm:gap-2">
                          <div className="min-w-0">
                            <Link
                              href={details.href}
                              onClick={onClose}
                              className="
                                line-clamp-2
                                text-[13px]
                                font-medium
                                leading-[18px]
                                text-[var(--color-text)]
                                transition-colors
                                hover:text-[var(--color-primary)]
                                sm:text-sm
                                sm:leading-5
                              "
                            >
                              {details.name}
                            </Link>

                            <p className="mt-1 text-[9px] font-medium uppercase tracking-[0.1em] text-[#8A968F] sm:text-[10px]">
                              {details.typeLabel}
                            </p>

                            <p className="mt-0.5 truncate text-[11px] text-[#6F8075] sm:text-xs">
                              {details.subtitle}
                            </p>
                          </div>

                          {/* Remove */}

                          <button
                            type="button"
                            onClick={() => handleRemove(item)}
                            disabled={isBusy}
                            aria-label={`Remove ${details.name} from cart`}
                            className="
                              flex
                              h-8
                              w-8
                              shrink-0
                              cursor-pointer
                              items-center
                              justify-center
                              rounded-full
                              text-[#9AA59F]
                              transition-colors
                              hover:bg-[#F6E9E7]
                              hover:text-[#B9827D]
                              disabled:cursor-not-allowed
                              disabled:opacity-40
                            "
                          >
                            <Trash2 size={15} strokeWidth={1.8} />
                          </button>
                        </div>

                        <div className="mt-2.5 flex items-end justify-between gap-2 sm:mt-3 sm:gap-3">
                          {/* Quantity */}

                          <div
                            className="
                              flex
                              h-8
                              items-center
                              overflow-hidden
                              rounded-lg
                              border
                              border-[#DDE5DF]
                              sm:h-9
                            "
                          >
                            <button
                              type="button"
                              onClick={() => handleDecrease(item)}
                              disabled={isBusy}
                              aria-label={`Decrease quantity of ${details.name}`}
                              className="
                                flex
                                h-full
                                w-8
                                cursor-pointer
                                items-center
                                justify-center
                                text-[#52635A]
                                transition-colors
                                hover:bg-[#E8F1EC]
                                hover:text-[var(--color-primary)]
                                disabled:cursor-not-allowed
                                disabled:opacity-40
                                sm:w-9
                              "
                            >
                              <Minus size={13} strokeWidth={2} />
                            </button>

                            <span
                              className="
                                flex
                                h-full
                                min-w-8
                                items-center
                                justify-center
                                border-x
                                border-[#DDE5DF]
                                px-1.5
                                text-[11px]
                                font-semibold
                                text-[var(--color-text)]
                                sm:min-w-9
                                sm:px-2
                                sm:text-xs
                              "
                            >
                              {item.quantity}
                            </span>

                            <button
                              type="button"
                              onClick={() => handleIncrease(item)}
                              disabled={isBusy}
                              aria-label={`Increase quantity of ${details.name}`}
                              className="
                                flex
                                h-full
                                w-8
                                cursor-pointer
                                items-center
                                justify-center
                                text-[#52635A]
                                transition-colors
                                hover:bg-[#E8F1EC]
                                hover:text-[var(--color-primary)]
                                disabled:cursor-not-allowed
                                disabled:opacity-40
                                sm:w-9
                              "
                            >
                              <Plus size={13} strokeWidth={2} />
                            </button>
                          </div>

                          {/* Price */}

                          <div className="text-right">
                            <p className="text-[10px] text-[#7A8A80] sm:text-xs">
                              {formatPrice(itemPrice)} each
                            </p>

                            <p className="mt-0.5 text-[13px] font-semibold text-[var(--color-primary)] sm:text-sm">
                              {formatPrice(itemTotal)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* =====================================================
            FOOTER
        ===================================================== */}

        {items.length > 0 && (
          <div
            className="
              shrink-0
              border-t
              border-[#E8F1EC]
              bg-white
              px-4
              pb-4
              pt-3.5
              sm:px-6
              sm:pb-6
              sm:pt-4
            "
          >
            {/* Subtotal */}

            <div className="flex items-center justify-between">
              <span className="text-xs text-[#6F8075] sm:text-sm">Subtotal</span>

              <span className="text-base font-semibold text-[var(--color-text)] sm:text-lg">
                {formatPrice(subtotal)}
              </span>
            </div>

            <p className="mt-1 text-[10px] leading-4 text-[#8A968F] sm:text-[11px] sm:leading-5">
              Shipping charges and applicable discounts are calculated at checkout.
            </p>

            {/* Actions */}

            <div className="mt-3 grid gap-2 sm:mt-4 sm:gap-2.5">
              <Link
                href="/checkout"
                onClick={onClose}
                className="
                  flex
                  min-h-11
                  w-full
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-[var(--color-primary)]
                  bg-[var(--color-button)]
                  px-4
                  py-2.5
                  text-xs
                  font-medium
                  text-white
                  transition-all
                  duration-200
                  hover:bg-[var(--color-primary)]
                  hover:shadow-md
                  sm:text-sm
                "
              >
                Proceed to Checkout
              </Link>

              <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                <Link
                  href="/cart"
                  onClick={onClose}
                  className="
                    flex
                    min-h-10
                    items-center
                    justify-center
                    rounded-xl
                    border
                    border-[var(--color-primary)]
                    bg-white
                    px-2
                    py-2.5
                    text-xs
                    font-medium
                    text-[var(--color-primary)]
                    transition-colors
                    hover:bg-[#E8F1EC]
                    sm:min-h-11
                    sm:px-3
                    sm:text-sm
                  "
                >
                  View Cart
                </Link>

                <button
                  type="button"
                  onClick={onClose}
                  className="
                    min-h-10
                    cursor-pointer
                    rounded-xl
                    border
                    border-[#DDE5DF]
                    bg-white
                    px-2
                    py-2.5
                    text-xs
                    font-medium
                    text-[#52635A]
                    transition-colors
                    hover:bg-[#F5F8F6]
                    sm:min-h-11
                    sm:px-3
                    sm:text-sm
                  "
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
