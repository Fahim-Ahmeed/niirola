"use client";

import Image from "next/image";
import { ShoppingBag } from "lucide-react";

import { getProductImageAlt, getProductImageUrl } from "@/utils/images";
import { getProductPricing } from "@/utils/pricing";

import type { CartItem } from "@/features/cart/types/cart.types";
import type { ProductDetails, ProductVariant } from "@/features/products/types/product.types";

interface CheckoutOrderSummaryProps {
  isBuyNow: boolean;
  buyNowProduct: ProductDetails | undefined;
  buyNowVariant: ProductVariant | null;
  buyNowQuantity: number | null;

  cartItems: CartItem[];

  subtotal: number;

  isCreatingCheckout: boolean;
  onPlaceOrder: () => void;

  canPlaceOrder: boolean;
}

export default function CheckoutOrderSummary({
  isBuyNow,
  buyNowProduct,
  buyNowVariant,
  buyNowQuantity,
  cartItems,
  subtotal,
  isCreatingCheckout,
  onPlaceOrder,
  canPlaceOrder,
}: CheckoutOrderSummaryProps) {
  const buyNowPricing = getProductPricing(buyNowVariant);

  const buyNowSubtotal =
    buyNowVariant && buyNowQuantity ? buyNowPricing.salePrice * buyNowQuantity : 0;

  return (
    <aside className="h-fit rounded-2xl border border-[#E8ECE8] bg-white p-5 sm:p-6">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <h2 className="text-lg font-semibold text-[#1F2923]">Order Summary</h2>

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

              <p className="mt-1 text-sm font-semibold text-[#2F6B4F]">
                ৳{buyNowSubtotal.toLocaleString("en-BD")}
              </p>
            </div>
          </div>
        ) : (
          /* CART */

          cartItems.map((item) => {
            const { salePrice } = getProductPricing(item.variant);

            const itemTotal = salePrice * item.quantity;

            return (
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

                  <p className="mt-1 text-sm font-semibold text-[#2F6B4F]">
                    ৳{itemTotal.toLocaleString("en-BD")}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* =====================================================
          TOTALS
      ===================================================== */}

      <div className="mt-6 space-y-3 border-t border-[#E8ECE8] pt-5">
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#6F8075]">Subtotal</span>

          <span className="font-medium text-[#334139]">৳{subtotal.toLocaleString("en-BD")}</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-[#6F8075]">Delivery</span>

          <span className="text-xs text-[#7A8A80]">Calculated at checkout</span>
        </div>
      </div>

      {/* =====================================================
          PLACE ORDER
      ===================================================== */}

      <button
        type="button"
        onClick={onPlaceOrder}
        disabled={!canPlaceOrder || isCreatingCheckout}
        className="
          mt-6
          flex
          w-full
          cursor-pointer
          items-center
          justify-center
          gap-2
          rounded-xl
          bg-[#2F6B4F]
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
            Place Order
          </>
        )}
      </button>

      <p className="mt-3 text-center text-[11px] leading-4 text-[#9AA59E]">
        Delivery charge and final total will be confirmed by the server based on your selected
        address.
      </p>
    </aside>
  );
}
