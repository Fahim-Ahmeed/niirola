"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { useToast } from "@/components/ui/hooks/useToast";
import CartItem from "./CartItem";
import CartSummary from "./CartSummary";
import { useConfirm } from "@/components/ui/modal/useConfirm";
import { useCart } from "@/features/cart/hooks/useCart";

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
  const [updatingVariantId, setUpdatingVariantId] = useState<string | null>(null);
  const { confirm } = useConfirm();
  const [removingVariantId, setRemovingVariantId] = useState<string | null>(null);
  const toast = useToast();

  const handleUpdateQuantity = async (variantId: string, quantity: number) => {
    if (updatingVariantId || removingVariantId) {
      return;
    }

    try {
      setUpdatingVariantId(variantId);

      await updateQuantity(variantId, quantity);
    } catch (error: unknown) {
      console.error("FAILED TO UPDATE CART QUANTITY:", error);

      toast.error("Failed to update quantity.", {
        description: "Please try again in a moment.",
      });
    } finally {
      setUpdatingVariantId(null);
    }
  };

  const handleRemove = async (variantId: string) => {
    if (updatingVariantId || removingVariantId) {
      return;
    }

    try {
      setRemovingVariantId(variantId);

      await removeItem(variantId);

      toast.success("Item removed from your cart.");
    } catch (error: unknown) {
      console.error("FAILED TO REMOVE CART ITEM:", error);

      toast.error("Failed to remove this item from your cart.", {
        description: "Please try again in a moment.",
      });
    } finally {
      setRemovingVariantId(null);
    }
  };

  const handleClearCart = async () => {
    if (updatingVariantId || removingVariantId || isClearingCart) {
      return;
    }

    confirm({
      title: "Clear your cart?",
      description: "All items in your cart will be removed. This action cannot be undone.",
      confirmText: "Clear Cart",
      cancelText: "Keep Cart",
      variant: "danger",

      onConfirm: async () => {
        try {
          await clearCart();

          toast.success("Your cart has been cleared.");
        } catch (error: unknown) {
          console.error("FAILED TO CLEAR CART:", error);

          toast.error("Failed to clear your cart.", {
            description: "Please try again in a moment.",
          });

          throw error;
        }
      },
    });
  };

  /*
   * ==========================================
   * LOADING
   * ==========================================
   *
   * Works for both guest and authenticated
   * carts.
   */
  if (isLoading) {
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="animate-pulse">
          <div className="h-8 w-32 rounded bg-[#EAE3DE]" />

          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
            <div className="rounded-2xl border border-[#E8ECE8] p-5">
              <div className="h-28 rounded-xl bg-[#F1ECE8]" />
              <div className="mt-5 h-28 rounded-xl bg-[#F1ECE8]" />
            </div>

            <div className="h-64 rounded-2xl bg-[#F1ECE8]" />
          </div>
        </div>
      </section>
    );
  }

  /*
   * ==========================================
   * ERROR
   * ==========================================
   */

  if (error) {
    return (
      <section className="mx-auto flex min-h-[60vh] w-full max-w-7xl items-center justify-center px-4 py-10">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-[var(--color-text)]">
            Unable to load your cart
          </h1>

          <p className="mt-2 text-sm text-[#7A8A80]">
            Something went wrong while loading your cart.
          </p>

          <Link
            href="/"
            className="
              mt-5
              inline-flex
              items-center
              gap-2
              rounded-xl
              bg-[var(--color-primary)]
              px-5
              py-3
              text-sm
              font-medium
              text-white
              transition-colors
              hover:bg-[#24543E]
            "
          >
            <ArrowLeft size={16} strokeWidth={1.8} />
            Continue Shopping
          </Link>
        </div>
      </section>
    );
  }

  /*
   * ==========================================
   * EMPTY CART
   * ==========================================
   */

  if (items.length === 0) {
    return (
      <section className="mx-auto flex min-h-[60vh] w-full max-w-7xl items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-md text-center">
          <div
            className="
              mx-auto
              flex
              h-20
              w-20
              items-center
              justify-center
              rounded-full
              bg-[#F8F3EF]
              text-[#7A8A80]
            "
          >
            <ShoppingBag size={32} strokeWidth={1.5} />
          </div>

          <h1 className="mt-6 text-2xl font-semibold text-[var(--color-text)]">
            Your cart is empty
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#7A8A80]">
            Looks like you haven&apos;t added anything to your cart yet.
          </p>

          <Link
            href="/"
            className="
              mt-6
              inline-flex
              items-center
              gap-2
              rounded-xl
              bg-[var(--color-primary)]
              px-6
              py-3.5
              text-sm
              font-medium
              text-white
              transition-colors
              hover:bg-[#24543E]
            "
          >
            Start Shopping
            <ArrowLeft size={16} strokeWidth={1.8} />
          </Link>
        </div>
      </section>
    );
  }

  /*
   * ==========================================
   * CART
   * ==========================================
   */

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* ========================================
          HEADER
      ======================================== */}

      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#9A8174]">Shopping</p>

          <h1 className="mt-2 text-2xl font-semibold text-[var(--color-text)] sm:text-3xl">
            Your Cart
          </h1>

          <p className="mt-2 text-sm text-[#7A8A80]">
            {itemCount} {itemCount === 1 ? "item" : "items"} in your cart
          </p>
        </div>

        <Link
          href="/"
          className="
            hidden
            items-center
            gap-2
            text-sm
            font-medium
            text-[#6F8075]
            transition-colors
            hover:text-[var(--color-primary)]
            sm:inline-flex
          "
        >
          <ArrowLeft size={16} strokeWidth={1.8} />
          Continue Shopping
        </Link>
      </div>

      {/* ========================================
          CONTENT
      ======================================== */}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* ======================================
            CART ITEMS
        ====================================== */}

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
          <div className="divide-y divide-[#E8ECE8]">
            {items.map((item) => (
              <CartItem
                key={item.variant._id}
                item={item}
                onUpdateQuantity={handleUpdateQuantity}
                onRemove={handleRemove}
                isUpdating={updatingVariantId === item.variant._id}
                isRemoving={removingVariantId === item.variant._id}
              />
            ))}
          </div>

          {/* Mobile continue shopping */}

          <Link
            href="/"
            className="
              mt-6
              inline-flex
              items-center
              gap-2
              text-sm
              font-medium
              text-[#6F8075]
              transition-colors
              hover:text-[var(--color-primary)]
              sm:hidden
            "
          >
            <ArrowLeft size={16} strokeWidth={1.8} />
            Continue Shopping
          </Link>
        </div>

        {/* ======================================
            SUMMARY
        ====================================== */}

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
