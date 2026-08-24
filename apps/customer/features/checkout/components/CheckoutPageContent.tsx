"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { AlertCircle, ArrowLeft, Loader2, ShoppingBag, Truck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import AddressForm from "@/features/address/components/AddressForm";
import AddressList from "@/features/address/components/AddressList";
import { useAddresses } from "@/features/address/hooks/useAddress";
import { useCart } from "@/features/cart/hooks/useCart";
import { useCheckout } from "@/features/checkout/hooks/useCheckout";
import { useGetProductByIdQuery } from "@/store/api/productsApi";

import type { CreateAddressPayload } from "@/features/address/types/address.types";

export default function CheckoutPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  /*
   * =====================================================
   * BUY NOW PARAMETERS
   * =====================================================
   */

  const productId = searchParams.get("productId");
  const variantId = searchParams.get("variantId");

  const quantityParam = searchParams.get("quantity");
  const parsedQuantity = Number(quantityParam);

  const buyNowQuantity =
    Number.isInteger(parsedQuantity) && parsedQuantity > 0 ? parsedQuantity : null;

  const isBuyNow = Boolean(productId && variantId && buyNowQuantity);

  /*
   * =====================================================
   * CART
   * =====================================================
   */

  const {
    items: cartItems,
    subtotal: cartSubtotal,
    isLoading: isCartLoading,
    error: cartError,
  } = useCart();

  /*
   * =====================================================
   * ADDRESSES
   * =====================================================
   */

  const {
    addresses,
    isLoading: isAddressLoading,
    isCreating,
    createAddress,
    deleteAddress,
    setDefaultAddress,
    isDeleting,
    isSettingDefault,
    error: addressError,
  } = useAddresses();

  /*
   * =====================================================
   * CHECKOUT
   * =====================================================
   */

  const { createCheckout, isCreatingCheckout, checkoutError } = useCheckout();

  /*
   * =====================================================
   * BUY NOW PRODUCT
   * =====================================================
   */

  const {
    data: buyNowProductResponse,
    isLoading: isBuyNowProductLoading,
    isError: isBuyNowProductError,
  } = useGetProductByIdQuery(productId!, {
    skip: !isBuyNow,
  });

  const buyNowProduct = buyNowProductResponse?.data;

  const buyNowVariant = useMemo(() => {
    if (!buyNowProduct || !variantId) {
      return null;
    }

    return buyNowProduct.variants.find((variant) => variant._id === variantId) ?? null;
  }, [buyNowProduct, variantId]);

  /*
   * =====================================================
   * SELECTED ADDRESS
   * =====================================================
   */

  const defaultAddress = addresses.find((address) => address.isDefault);

  const [selectedAddressId, setSelectedAddressId] = useState<string | undefined>();

  const activeAddressId = selectedAddressId ?? defaultAddress?._id ?? addresses[0]?._id;

  /*
   * =====================================================
   * ADDRESS FORM
   * =====================================================
   */

  const [showAddressForm, setShowAddressForm] = useState(false);

  /*
   * =====================================================
   * LOCAL ERROR
   * =====================================================
   */

  const [localError, setLocalError] = useState("");

  /*
   * =====================================================
   * BUY NOW PRICE
   * =====================================================
   */

  const buyNowRegularPrice = buyNowVariant?.price ?? 0;

  const buyNowSalePrice =
    buyNowVariant?.discountPrice != null && buyNowVariant.discountPrice < buyNowRegularPrice
      ? buyNowVariant.discountPrice
      : buyNowRegularPrice;

  const buyNowSubtotal = buyNowVariant && buyNowQuantity ? buyNowSalePrice * buyNowQuantity : 0;

  /*
   * =====================================================
   * FINAL DISPLAY SUBTOTAL
   * =====================================================
   */

  const subtotal = isBuyNow ? buyNowSubtotal : cartSubtotal;

  /*
   * =====================================================
   * CREATE ADDRESS
   * =====================================================
   */

  const handleCreateAddress = async (data: CreateAddressPayload) => {
    setLocalError("");

    try {
      const response = await createAddress(data);

      const newAddressId = response.data?._id;

      if (newAddressId) {
        setSelectedAddressId(newAddressId);
      }

      setShowAddressForm(false);
    } catch (error) {
      console.error("Failed to create address:", error);
      throw error;
    }
  };

  /*
   * =====================================================
   * SELECT ADDRESS
   * =====================================================
   */

  const handleSelectAddress = (addressId: string) => {
    setSelectedAddressId(addressId);
    setLocalError("");
  };

  /*
   * =====================================================
   * DELETE ADDRESS
   * =====================================================
   */

  const handleDeleteAddress = async (addressId: string) => {
    try {
      await deleteAddress(addressId);

      if (selectedAddressId === addressId) {
        setSelectedAddressId(undefined);
      }
    } catch (error) {
      console.error("Failed to delete address:", error);
      throw error;
    }
  };

  /*
   * =====================================================
   * SET DEFAULT ADDRESS
   * =====================================================
   */

  const handleSetDefaultAddress = async (addressId: string) => {
    try {
      await setDefaultAddress(addressId);
      setSelectedAddressId(addressId);
    } catch (error) {
      console.error("Failed to set default address:", error);
      throw error;
    }
  };

  /*
   * =====================================================
   * PLACE ORDER
   * =====================================================
   */

  const handleCheckout = async () => {
    setLocalError("");

    if (!activeAddressId) {
      setLocalError("Please select a delivery address.");
      return;
    }

    /*
     * BUY NOW VALIDATION
     */

    if (isBuyNow) {
      if (!productId || !variantId || !buyNowQuantity) {
        setLocalError("Invalid Buy Now information.");
        return;
      }

      if (!buyNowProduct || !buyNowVariant) {
        setLocalError("Product information could not be loaded.");
        return;
      }

      if (buyNowVariant.stockQuantity < buyNowQuantity) {
        setLocalError("The selected quantity is no longer available.");
        return;
      }
    }

    /*
     * CART VALIDATION
     */

    if (!isBuyNow && cartItems.length === 0) {
      setLocalError("Your cart is empty.");
      return;
    }

    /*
     * CREATE CHECKOUT
     */

    try {
      const response = await createCheckout(
        isBuyNow
          ? {
              addressId: activeAddressId,
              buyNow: {
                productId: productId!,
                variantId: variantId!,
                quantity: buyNowQuantity!,
              },
            }
          : {
              addressId: activeAddressId,
            }
      );

      /*
       * Redirect after successful checkout
       */

      if (response.data?._id) {
        router.push(`/order/${response.data._id}?created=true`);
      }
    } catch (error) {
      console.error("Checkout failed:", error);
      setLocalError("Unable to complete checkout. Please try again.");
    }
  };

  /*
   * =====================================================
   * LOADING
   * =====================================================
   */

  if (isAddressLoading || (!isBuyNow && isCartLoading) || (isBuyNow && isBuyNowProductLoading)) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-40 rounded bg-[#E8ECE8]" />

          <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
            <div className="h-72 rounded-2xl bg-[#F3F6F4]" />
            <div className="h-72 rounded-2xl bg-[#F3F6F4]" />
          </div>
        </div>
      </main>
    );
  }

  /*
   * =====================================================
   * BUY NOW PRODUCT ERROR
   * =====================================================
   */

  if (isBuyNow && (isBuyNowProductError || !buyNowProduct || !buyNowVariant)) {
    return (
      <main className="flex min-h-[500px] items-center justify-center px-4">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FDF0EF] text-[#B44A43]">
            <AlertCircle size={25} />
          </div>

          <h1 className="mt-4 text-lg font-semibold text-[#1F2923]">Product unavailable</h1>

          <p className="mt-1 text-sm text-[#7A8A80]">
            This product or variant could not be loaded.
          </p>

          <Link
            href="/shop"
            className="mt-5 inline-flex rounded-xl bg-[#2F6B4F] px-5 py-3 text-sm font-medium text-white hover:bg-[#24543E]"
          >
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  /*
   * =====================================================
   * CART ERROR
   * =====================================================
   */

  if (!isBuyNow && cartError) {
    return (
      <main className="flex min-h-[500px] items-center justify-center px-4">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FDF0EF] text-[#B44A43]">
            <AlertCircle size={25} />
          </div>

          <h1 className="mt-4 text-lg font-semibold text-[#1F2923]">Unable to load cart</h1>

          <p className="mt-1 text-sm text-[#7A8A80]">Please refresh the page and try again.</p>
        </div>
      </main>
    );
  }

  /*
   * =====================================================
   * EMPTY CART
   * =====================================================
   */

  if (!isBuyNow && cartItems.length === 0) {
    return (
      <main className="flex min-h-[500px] items-center justify-center px-4">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F1EC] text-[#2F6B4F]">
            <ShoppingBag size={25} />
          </div>

          <h1 className="mt-4 text-lg font-semibold text-[#1F2923]">Your cart is empty</h1>

          <p className="mt-1 text-sm text-[#7A8A80]">
            Add some products before proceeding to checkout.
          </p>

          <Link
            href="/shop"
            className="mt-5 inline-flex rounded-xl bg-[#2F6B4F] px-5 py-3 text-sm font-medium text-white hover:bg-[#24543E]"
          >
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  /*
   * =====================================================
   * MAIN CHECKOUT
   * =====================================================
   */

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* HEADER */}

      <div className="mb-7">
        <Link
          href="/cart"
          className="inline-flex items-center gap-1.5 text-sm text-[#6F8075] transition-colors hover:text-[#2F6B4F]"
        >
          <ArrowLeft size={16} />
          Back to Cart
        </Link>

        <h1 className="mt-4 text-2xl font-semibold text-[#1F2923] sm:text-3xl">Checkout</h1>

        <p className="mt-1 text-sm text-[#7A8A80]">
          {isBuyNow
            ? "Complete your purchase with your selected product."
            : "Review your order and choose a delivery address."}
        </p>
      </div>

      {/* ERROR */}

      {(localError || addressError || checkoutError) && (
        <div className="mb-6 flex items-start gap-3 rounded-xl bg-[#FDF0EF] px-4 py-3 text-sm text-[#B44A43]">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />

          <span>
            {localError || "Something went wrong. Please check your information and try again."}
          </span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        {/* LEFT */}

        <div className="space-y-6">
          {/* ADDRESS */}

          {showAddressForm ? (
            <AddressForm
              onSubmit={handleCreateAddress}
              onCancel={() => setShowAddressForm(false)}
              isSubmitting={isCreating}
            />
          ) : (
            <AddressList
              addresses={addresses}
              selectedAddressId={activeAddressId}
              onSelect={handleSelectAddress}
              onAddNew={() => setShowAddressForm(true)}
              onDelete={handleDeleteAddress}
              onSetDefault={handleSetDefaultAddress}
              isDeleting={isDeleting}
              isSettingDefault={isSettingDefault}
            />
          )}

          {/* SHIPPING NOTE */}

          {!showAddressForm && addresses.length > 0 && (
            <div className="flex items-start gap-3 rounded-2xl border border-[#E8ECE8] bg-[#F8FBF9] p-4">
              <Truck size={19} className="mt-0.5 shrink-0 text-[#2F6B4F]" />

              <div>
                <p className="text-sm font-medium text-[#334139]">Delivery charge</p>

                <p className="mt-1 text-xs leading-5 text-[#7A8A80]">
                  Delivery charge and estimated delivery time will be calculated automatically based
                  on your selected delivery address.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT — ORDER SUMMARY */}

        <aside className="h-fit rounded-2xl border border-[#E8ECE8] bg-white p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-[#1F2923]">Order Summary</h2>

          {/* ITEMS */}

          <div className="mt-5 space-y-4">
            {isBuyNow && buyNowProduct && buyNowVariant ? (
              <div className="flex gap-3">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F3F6F4]">
                  {buyNowProduct.images?.[0]?.url ? (
                    <Image
                      src={buyNowProduct.images[0].url}
                      alt={buyNowProduct.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="h-full w-full bg-[#F3F6F4]" />
                  )}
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
              cartItems.map((item) => {
                const regularPrice = item.variant.price;

                const salePrice =
                  item.variant.discountPrice != null && item.variant.discountPrice < regularPrice
                    ? item.variant.discountPrice
                    : regularPrice;

                const itemTotal = salePrice * item.quantity;

                return (
                  <div key={item.variant._id} className="flex gap-3">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F3F6F4]">
                      {item.variant.images?.[0]?.url ? (
                        <Image
                          src={item.variant.images[0].url}
                          alt={item.product.name}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="h-full w-full bg-[#F3F6F4]" />
                      )}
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

          {/* TOTALS */}

          <div className="mt-6 space-y-3 border-t border-[#E8ECE8] pt-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6F8075]">Subtotal</span>

              <span className="font-medium text-[#334139]">
                ৳{subtotal.toLocaleString("en-BD")}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6F8075]">Delivery</span>

              <span className="text-xs text-[#7A8A80]">Calculated at checkout</span>
            </div>
          </div>

          {/* PLACE ORDER */}

          <button
            type="button"
            onClick={handleCheckout}
            disabled={
              isCreatingCheckout ||
              showAddressForm ||
              !activeAddressId ||
              (isBuyNow && !buyNowVariant)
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
                <Loader2 size={18} className="animate-spin" />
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
      </div>
    </main>
  );
}
