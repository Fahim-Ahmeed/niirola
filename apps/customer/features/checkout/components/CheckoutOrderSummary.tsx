"use client";

import Image from "next/image";
import { Check, ShoppingBag } from "lucide-react";

import { getProductImageAlt, getProductImageUrl } from "@/utils/images";

import type { CartItem, CartProductItem } from "@/features/cart/types/cart.types";

import type { ProductDetails, ProductVariant } from "@/features/products/types/product.types";

import type {
  CheckoutPaymentMethod,
  CheckoutPreviewResponse,
} from "@/features/checkout/types/checkout.types";

interface CheckoutOrderSummaryProps {
  isBuyNow: boolean;

  buyNowProduct: ProductDetails | undefined;

  buyNowVariant: ProductVariant | null;

  buyNowQuantity: number | null;

  cartItems: CartItem[];

  preview: CheckoutPreviewResponse["data"] | undefined;

  paymentMethod: CheckoutPaymentMethod;

  isPreviewLoading: boolean;

  isPreviewError: boolean;

  isCreatingCheckout: boolean;

  onPaymentMethodChange: (paymentMethod: CheckoutPaymentMethod) => void;

  onPlaceOrder: () => void;

  canPlaceOrder: boolean;
}

const isProductCartItem = (item: CartItem): item is CartProductItem => {
  return item.type === "PRODUCT" && item.variant != null;
};

export default function CheckoutOrderSummary({
  isBuyNow,
  buyNowProduct,
  buyNowVariant,
  buyNowQuantity,
  cartItems,
  preview,
  paymentMethod,
  isPreviewLoading,
  isPreviewError,
  isCreatingCheckout,
  onPaymentMethodChange,
  onPlaceOrder,
  canPlaceOrder,
}: CheckoutOrderSummaryProps) {
  /*
   * =====================================================
   * PAYMENT METHOD OPTIONS
   * =====================================================
   */

  const paymentMethods: {
    value: CheckoutPaymentMethod;
    label: string;
    description: string;
    disabled?: boolean;
  }[] = [
    {
      value: "COD",
      label: "Cash on Delivery",
      description: "Pay when your order is delivered",
    },
    {
      value: "SSLCOMMERZ",
      label: "Online Payment",
      description: "Pay securely with SSLCommerz",
    },
    {
      value: "BKASH",
      label: "bKash",
      description: "Pay with bKash",
      disabled: true,
    },
  ];

  /*
   * =====================================================
   * COD ADVANCE
   * =====================================================
   */

  const hasCodAdvance = paymentMethod === "COD" && Boolean(preview?.codAdvance.required);

  /*
   * =====================================================
   * CTA LABEL
   * =====================================================
   */

  const getButtonLabel = () => {
    if (paymentMethod === "SSLCOMMERZ") {
      return "Pay Securely";
    }

    if (paymentMethod === "BKASH") {
      return "Pay with bKash";
    }

    if (hasCodAdvance) {
      return "Place Order & Pay Advance";
    }

    return "Place Order";
  };

  const buttonLabel = getButtonLabel();

  /*
   * =====================================================
   * FORMATTERS
   * =====================================================
   */

  const formatAmount = (amount: number) => `৳${amount.toLocaleString("en-BD")}`;

  /*
   * =====================================================
   * CART ITEMS
   * =====================================================
   *
   * The checkout order summary currently renders
   * product cart items only.
   *
   * Bundle support remains preserved in the Cart type
   * and backend. We simply narrow the union type here
   * before accessing product/variant fields.
   * =====================================================
   */

  const productCartItems = cartItems.filter(isProductCartItem);

  /*
   * =====================================================
   * RENDER
   * =====================================================
   */

  return (
    <aside className="h-fit rounded-2xl border border-[#E8ECE8] bg-white p-5 sm:p-6">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <h2 className="text-lg font-semibold text-[var(--color-text)]">Order Summary</h2>

      {/* =====================================================
          ITEMS
      ===================================================== */}

      <div className="mt-5 space-y-4">
        {/* BUY NOW */}

        {isBuyNow && buyNowProduct && buyNowVariant ? (
          <div className="flex gap-3">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F3F6F4]">
              <Image
                src={getProductImageUrl(buyNowProduct.images, buyNowVariant.images)}
                alt={getProductImageAlt(
                  buyNowProduct.images,
                  buyNowVariant.images,
                  buyNowProduct.name
                )}
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm font-medium text-[#334139]">
                {buyNowProduct.name}
              </p>

              <p className="mt-1 text-xs text-[#7A8A80]">Qty: {buyNowQuantity}</p>
            </div>
          </div>
        ) : (
          /* CART */

          productCartItems.map((item) => (
            <div key={item.variant._id} className="flex gap-3">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F3F6F4]">
                <Image
                  src={getProductImageUrl(item.product.images, item.variant.images)}
                  alt={getProductImageAlt(
                    item.product.images,
                    item.variant.images,
                    item.product.name
                  )}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-medium text-[#334139]">
                  {item.product.name}
                </p>

                <p className="mt-1 text-xs text-[#7A8A80]">Qty: {item.quantity}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* =====================================================
          PAYMENT METHOD
      ===================================================== */}

      <div className="mt-6 border-t border-[#E8ECE8] pt-5">
        <h3 className="text-sm font-semibold text-[#334139]">Payment Method</h3>

        <div className="mt-3 space-y-2">
          {paymentMethods.map((method) => {
            const isSelected = paymentMethod === method.value;

            return (
              <button
                key={method.value}
                type="button"
                disabled={method.disabled || isCreatingCheckout}
                onClick={() => onPaymentMethodChange(method.value)}
                className={`
                  flex
                  w-full
                  items-start
                  gap-3
                  rounded-xl
                  border
                  px-4
                  py-3
                  text-left
                  transition-colors
                  ${
                    isSelected
                      ? "border-[var(--color-primary)] bg-[#F3F8F5]"
                      : "border-[#E8ECE8] bg-white hover:border-[#B9C9BF]"
                  }
                  ${method.disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}
                `}
              >
                {/* RADIO */}

                <span
                  className={`
                    mt-0.5
                    flex
                    h-4
                    w-4
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    border
                    ${isSelected ? "border-[var(--color-primary)] bg-[var(--color-primary)]" : "border-[#B9C4BD]"}
                  `}
                >
                  {isSelected ? <Check size={10} strokeWidth={3} className="text-white" /> : null}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-[#334139]">{method.label}</span>

                  <span className="mt-0.5 block text-xs text-[#7A8A80]">{method.description}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =====================================================
          PREVIEW LOADING / ERROR / DATA
      ===================================================== */}

      {isPreviewLoading ? (
        <div className="mt-6 space-y-3 border-t border-[#E8ECE8] pt-5">
          <div className="h-4 w-full animate-pulse rounded bg-[#EEF2EF]" />

          <div className="h-4 w-4/5 animate-pulse rounded bg-[#EEF2EF]" />

          <div className="h-5 w-2/3 animate-pulse rounded bg-[#EEF2EF]" />
        </div>
      ) : isPreviewError ? (
        <div className="mt-6 rounded-xl border border-[#F0D7D4] bg-[#FFF7F6] px-4 py-3">
          <p className="text-xs leading-5 text-[#9A514A]">
            We could not calculate your order total. Please check your delivery address and try
            again.
          </p>
        </div>
      ) : preview ? (
        <>
          {/* =====================================================
              TOTALS
          ===================================================== */}

          <div className="mt-6 space-y-3 border-t border-[#E8ECE8] pt-5">
            {/* SUBTOTAL */}

            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6F8075]">Subtotal</span>

              <span className="font-medium text-[#334139]">{formatAmount(preview.subtotal)}</span>
            </div>

            {/* DISCOUNT */}

            {preview.discountAmount > 0 ? (
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#6F8075]">Discount</span>

                <span className="font-medium text-[var(--color-primary)]">
                  -{formatAmount(preview.discountAmount)}
                </span>
              </div>
            ) : null}

            {/* DELIVERY */}

            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6F8075]">Delivery</span>

              {preview.freeDelivery.eligible ? (
                <span className="font-medium text-[var(--color-primary)]">FREE</span>
              ) : (
                <span className="font-medium text-[#334139]">
                  {formatAmount(preview.customerShippingCharge)}
                </span>
              )}
            </div>

            {/* TOTAL */}

            <div className="flex items-center justify-between border-t border-[#E8ECE8] pt-3">
              <span className="text-sm font-semibold text-[#334139]">Total</span>

              <span className="text-base font-semibold text-[var(--color-primary)]">
                {formatAmount(preview.totalAmount)}
              </span>
            </div>
          </div>

          {/* =====================================================
              COD ADVANCE
          ===================================================== */}

          {hasCodAdvance ? (
            <div className="mt-4 rounded-xl border border-[#E8D8B8] bg-[#FBF7EE] p-4">
              <p className="text-sm font-semibold text-[#6F5630]">COD advance required</p>

              <div className="mt-3 space-y-2 text-xs">
                {/* PAY NOW */}

                <div className="flex items-center justify-between">
                  <span className="text-[#85745C]">Pay now</span>

                  <span className="font-semibold text-[#6F5630]">
                    {formatAmount(preview.codAdvance.amount)}
                  </span>
                </div>

                {/* REMAINING COD */}

                <div className="flex items-center justify-between">
                  <span className="text-[#85745C]">Remaining COD</span>

                  <span className="font-semibold text-[#334139]">
                    {formatAmount(preview.codAdvance.codAmount)}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-[11px] leading-4 text-[#8B785B]">
                The advance is required to confirm your COD order. The remaining amount will be
                collected on delivery.
              </p>
            </div>
          ) : null}
        </>
      ) : null}

      {/* =====================================================
          CTA
      ===================================================== */}

      <button
        type="button"
        onClick={onPlaceOrder}
        disabled={
          !canPlaceOrder || isCreatingCheckout || isPreviewLoading || isPreviewError || !preview
        }
        className="
          mt-6
          flex
          w-full
          cursor-pointer
          items-center
          justify-center
          gap-2
          rounded-xl
          bg-[var(--color-button)]
          px-5
          py-3.5
          text-sm
          font-medium
          text-white
          transition-colors
          hover:bg-[#24543E]
          disabled:cursor-not-allowed
          disabled:bg-[#DDE5DF]
          disabled:text-[#7A8A80]
        "
      >
        {isCreatingCheckout ? (
          <>
            <span className="h-[18px] w-[18px] animate-spin rounded-full border-2 border-white/40 border-t-white" />
            Processing...
          </>
        ) : (
          <>
            <ShoppingBag size={18} strokeWidth={1.8} />

            {buttonLabel}
          </>
        )}
      </button>

      {/* =====================================================
          SERVER AUTHORITY NOTE
      ===================================================== */}

      <p className="mt-3 text-center text-[11px] leading-4 text-[#9AA59E]">
        Final order amounts are calculated and validated securely by the server when your order is
        placed.
      </p>
    </aside>
  );
}
