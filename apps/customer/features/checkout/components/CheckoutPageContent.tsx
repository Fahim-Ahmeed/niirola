"use client";

import { getProductPricing } from "@/utils/pricing";
import { useMemo, useState } from "react";
import { AlertCircle, ArrowLeft, ShoppingBag, Truck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import CheckoutOrderSummary from "@/features/checkout/components/CheckoutOrderSummary";
import AddressForm from "@/features/address/components/AddressForm";
import AddressList from "@/features/address/components/AddressList";

import { useAddresses } from "@/features/address/hooks/useAddress";
import { useCart } from "@/features/cart/hooks/useCart";
import { useCheckout } from "@/features/checkout/hooks/useCheckout";

import { useGetProductByIdQuery } from "@/store/api/productsApi";

import type {
  Address,
  CreateAddressPayload,
  UpdateAddressPayload,
} from "@/features/address/types/address.types";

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
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    isUpdating,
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
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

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

  const buyNowPricing = getProductPricing(buyNowVariant);

  const buyNowSubtotal =
    buyNowVariant && buyNowQuantity ? buyNowPricing.salePrice * buyNowQuantity : 0;

  /*
   * =====================================================
   * FINAL DISPLAY SUBTOTAL
   * =====================================================
   */

  const subtotal = isBuyNow ? buyNowSubtotal : cartSubtotal;

  /*
   * =====================================================
   * SAVE ADDRESS
   * =====================================================
   */

  const handleSaveAddress = async (data: CreateAddressPayload | UpdateAddressPayload) => {
    setLocalError("");

    try {
      /*
       * UPDATE EXISTING ADDRESS
       */

      if (editingAddress) {
        await updateAddress(editingAddress._id, data as UpdateAddressPayload);
      } else {
        /*
         * CREATE NEW ADDRESS
         */

        const response = await createAddress(data as CreateAddressPayload);

        const newAddressId = response.data?._id;

        if (newAddressId) {
          setSelectedAddressId(newAddressId);
        }
      }

      /*
       * CLOSE FORM
       */

      setEditingAddress(null);
      setShowAddressForm(false);
    } catch (error) {
      console.error("Failed to save address:", error);
      throw error;
    }
  };

  /*
   * =====================================================
   * EDIT ADDRESS
   * =====================================================
   */

  const handleEditAddress = (address: Address) => {
    setEditingAddress(address);
    setShowAddressForm(true);
    setLocalError("");
  };

  /*
   * =====================================================
   * CANCEL ADDRESS FORM
   * =====================================================
   */

  const handleCancelAddressForm = () => {
    setEditingAddress(null);
    setShowAddressForm(false);
    setLocalError("");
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
       * REDIRECT AFTER SUCCESSFUL CHECKOUT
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
              key={editingAddress?._id ?? "new-address"}
              onSubmit={handleSaveAddress}
              onCancel={handleCancelAddressForm}
              isSubmitting={isCreating || isUpdating}
              editingAddress={editingAddress}
            />
          ) : (
            <AddressList
              addresses={addresses}
              selectedAddressId={activeAddressId}
              onSelect={handleSelectAddress}
              onAddNew={() => {
                setEditingAddress(null);
                setShowAddressForm(true);
              }}
              onEdit={handleEditAddress}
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

        <CheckoutOrderSummary
          isBuyNow={isBuyNow}
          buyNowProduct={buyNowProduct}
          buyNowVariant={buyNowVariant}
          buyNowQuantity={buyNowQuantity}
          cartItems={cartItems}
          subtotal={subtotal}
          isCreatingCheckout={isCreatingCheckout}
          onPlaceOrder={handleCheckout}
          canPlaceOrder={
            !showAddressForm && Boolean(activeAddressId) && (!isBuyNow || Boolean(buyNowVariant))
          }
        />
      </div>
    </main>
  );
}
