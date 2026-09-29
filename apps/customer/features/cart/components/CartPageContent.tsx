"use client";

import { useState } from "react";
import Link from "next/link";

import { ArrowLeft, ShoppingBag } from "lucide-react";

import { toast } from "sonner";

import CartItem from "./CartItem";
import CartSummary from "./CartSummary";

import { useConfirm } from "@/components/ui/modal/useConfirm";
import { useCart } from "@/features/cart/hooks/useCart";

import type {
  CartItem as CartItemType,
  RemoveCartItemInput,
  UpdateCartItemInput,
} from "@/features/cart/types/cart.types";

export default function CartPageContent() {
  const {
    items,
    itemCount,
    subtotal,
    updateQuantity,
    removeItem,
    clearCart,
    isLoading,
    isFetching,
    isClearingCart,
    error,
  } = useCart();

  const [updatingItemId, setUpdatingItemId] = useState<string | null>(null);

  const [removingItemId, setRemovingItemId] = useState<string | null>(null);

  const getItemId = (item: CartItemType) => {
    if (item.type === "PRODUCT") {
      return `PRODUCT-${item.variant._id}`;
    }

    return `BUNDLE-${item.bundle._id}`;
  };

  const getUpdateItem = (item: CartItemType): UpdateCartItemInput => {
    if (item.type === "PRODUCT") {
      return {
        type: "PRODUCT",
        variantId: item.variant._id,
      };
    }

    return {
      type: "BUNDLE",
      bundleId: item.bundle._id,
    };
  };

  const getRemoveItem = (item: CartItemType): RemoveCartItemInput => {
    if (item.type === "PRODUCT") {
      return {
        type: "PRODUCT",
        variantId: item.variant._id,
      };
    }

    return {
      type: "BUNDLE",
      bundleId: item.bundle._id,
    };
  };

  const handleUpdateQuantity = async (item: UpdateCartItemInput, quantity: number) => {
    const itemId =
      item.type === "PRODUCT" ? `PRODUCT-${item.variantId}` : `BUNDLE-${item.bundleId}`;

    if (updatingItemId === itemId) {
      return;
    }

    setUpdatingItemId(itemId);

    try {
      await updateQuantity(item, quantity);
    } catch (error: unknown) {
      console.error("FAILED TO UPDATE CART ITEM:", error);

      toast.error("Failed to update cart item.", {
        description: "Please try again in a moment.",
      });
    } finally {
      setUpdatingItemId(null);
    }
  };

  const handleRemove = async (item: RemoveCartItemInput) => {
    const itemId =
      item.type === "PRODUCT" ? `PRODUCT-${item.variantId}` : `BUNDLE-${item.bundleId}`;

    if (removingItemId === itemId) {
      return;
    }

    setRemovingItemId(itemId);

    try {
      await removeItem(item);

      toast.success("Item removed from your cart.");
    } catch (error: unknown) {
      console.error("FAILED TO REMOVE CART ITEM:", error);

      toast.error("Failed to remove cart item.", {
        description: "Please try again in a moment.",
      });
    } finally {
      setRemovingItemId(null);
    }
  };

  const { confirm } = useConfirm();

  const handleClearCart = () => {
    if (isClearingCart || items.length === 0) return;

    confirm({
      title: "Clear Cart",
      description: "Are you sure you want to remove all items from your cart?",
      confirmText: "Clear Cart",
      cancelText: "Cancel",
      onConfirm: async () => {
        try {
          await clearCart();

          toast.success("Cart cleared successfully");
        } catch (error: unknown) {
          console.error("FAILED TO CLEAR CART:", error);

          toast.error("Failed to clear cart");
        }
      },
    });
  };

  /*
   * ============================================================
   * LOADING
   * ============================================================
   */

  if (isLoading) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="animate-pulse">
          <div className="h-8 w-32 rounded bg-[#E8ECE8]" />

          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
            <div className="rounded-2xl border border-[#E8ECE8] p-6">
              <div className="h-24 rounded bg-[#F3F6F4]" />
              <div className="mt-5 h-24 rounded bg-[#F3F6F4]" />
            </div>

            <div className="h-72 rounded-2xl bg-[#F3F6F4]" />
          </div>
        </div>
      </section>
    );
  }

  /*
   * ============================================================
   * ERROR
   * ============================================================
   */

  if (error) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <ShoppingBag size={38} strokeWidth={1.5} className="mx-auto text-[#B9827D]" />

        <h1 className="mt-5 text-xl font-semibold text-[var(--color-text)]">
          Unable to load your cart
        </h1>

        <p className="mt-2 text-sm text-[#7A8A80]">Please try again in a moment.</p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="
            mt-6
            rounded-xl
            bg-[var(--color-button)]
            px-5
            py-3
            text-sm
            font-medium
            text-white
            transition-colors
            hover:opacity-90
          "
        >
          Try Again
        </button>
      </section>
    );
  }

  /*
   * ============================================================
   * EMPTY CART
   * ============================================================
   */

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl text-center">
          <div
            className="
              mx-auto
              flex
              h-20
              w-20
              items-center
              justify-center
              rounded-full
              bg-[#E8F1EC]
              text-[var(--color-primary)]
            "
          >
            <ShoppingBag size={32} strokeWidth={1.5} />
          </div>

          <h1 className="mt-6 text-2xl font-semibold text-[var(--color-text)]">
            Your cart is empty
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#7A8A80]">
            Looks like you have not added anything to your cart yet.
          </p>

          <Link
            href="/shop"
            className="
              mt-6
              inline-flex
              items-center
              gap-2
              rounded-xl
              bg-[var(--color-button)]
              px-5
              py-3
              text-sm
              font-medium
              text-white
              transition-opacity
              hover:opacity-90
            "
          >
            Continue Shopping
          </Link>
        </div>
      </section>
    );
  }

  /*
   * ============================================================
   * CART
   * ============================================================
   */

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}

      <div className="flex items-center justify-between gap-4">
        <div>
          <Link
            href="/shop"
            className="
              inline-flex
              items-center
              gap-2
              text-sm
              text-[#6F8075]
              transition-colors
              hover:text-[var(--color-primary)]
            "
          >
            <ArrowLeft size={16} strokeWidth={1.8} />
            Continue Shopping
          </Link>

          <h1 className="mt-4 text-2xl font-semibold text-[var(--color-text)] sm:text-3xl">
            Your Cart
          </h1>

          <p className="mt-1 text-sm text-[#7A8A80]">
            {itemCount} {itemCount === 1 ? "item" : "items"} in your cart
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Cart Items */}

        <div
          className="
            rounded-2xl
            border
            border-[#E8ECE8]
            bg-white
            p-5
            sm:p-6
          "
        >
          {items.map((item) => {
            const itemId = getItemId(item);

            return (
              <CartItem
                key={itemId}
                item={item}
                onUpdateQuantity={handleUpdateQuantity}
                onRemove={handleRemove}
                isUpdating={updatingItemId === itemId}
                isRemoving={removingItemId === itemId}
              />
            );
          })}
        </div>

        {/* Summary */}

        <div className="lg:sticky lg:top-24 lg:self-start">
          <CartSummary
            itemCount={itemCount}
            subtotal={subtotal}
            isLoading={isFetching}
            isClearing={isClearingCart}
            onClearCart={handleClearCart}
          />
        </div>
      </div>
    </section>
  );
}
