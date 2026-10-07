"use client";

import { useEffect, useMemo, useState } from "react";

import { AlertCircle, ArrowLeft, CalendarDays, ShoppingBag, Truck } from "lucide-react";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import AddressForm from "@/features/address/components/AddressForm";
import AddressList from "@/features/address/components/AddressList";
import CheckoutOrderSummary from "@/features/checkout/components/CheckoutOrderSummary";

import { useAddresses } from "@/features/address/hooks/useAddress";
import { useCart } from "@/features/cart/hooks/useCart";
import { useCheckout } from "@/features/checkout/hooks/useCheckout";
import { useAuth } from "@/features/auth/context/AuthContext";

import { useGetCheckoutPreviewQuery } from "@/store/api/checkoutApi";
import { useInitiatePaymentMutation } from "@/store/api/paymentApi";
import { useGetProductByIdQuery } from "@/store/api/productsApi";

import type {
  Address,
  CreateAddressPayload,
  UpdateAddressPayload,
} from "@/features/address/types/address.types";

import type {
  CheckoutPaymentMethod,
  CheckoutPayload,
  CheckoutShippingZoneType,
} from "@/features/checkout/types/checkout.types";

/*
 * ============================================================
 * LOADING
 * ============================================================
 */

function CheckoutLoading() {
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
 * ============================================================
 * SHIPPING ZONE LABEL
 * ============================================================
 */

const getShippingZoneLabel = (type: CheckoutShippingZoneType) => {
  switch (type) {
    case "INSIDE_DHAKA":
      return "Inside Dhaka";

    case "DHAKA_SUBURBAN":
      return "Dhaka Suburban";

    case "OUTSIDE_DHAKA":
      return "Outside Dhaka";

    default:
      return "Delivery Zone";
  }
};

/*
 * ============================================================
 * ESTIMATED DELIVERY LABEL
 * ============================================================
 */

const getEstimatedDeliveryLabel = (minDays: number, maxDays: number) => {
  if (minDays === maxDays) {
    return `${minDays} ${minDays === 1 ? "day" : "days"}`;
  }

  return `${minDays}–${maxDays} days`;
};

/*
 * ============================================================
 * AUTHENTICATED CHECKOUT CONTENT
 * ============================================================
 *
 * All authenticated-only hooks live inside this component.
 *
 * This prevents:
 *
 * Guest
 *   ↓
 * /checkout
 *   ↓
 * login
 *
 * from executing authenticated address / checkout APIs
 * before authentication is available.
 * ============================================================
 */

interface AuthenticatedCheckoutContentProps {
  productId: string | null;
  variantId: string | null;
  buyNowQuantity: number | null;
  isBuyNow: boolean;
}

function AuthenticatedCheckoutContent({
  productId,
  variantId,
  buyNowQuantity,
  isBuyNow,
}: AuthenticatedCheckoutContentProps) {
  const router = useRouter();

  /*
   * ============================================================
   * CART
   * ============================================================
   */

  const { items: cartItems, isLoading: isCartLoading, error: cartError } = useCart();

  /*
   * ============================================================
   * ADDRESSES
   * ============================================================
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
   * ============================================================
   * SELECTED ADDRESS
   * ============================================================
   */

  const defaultAddress = addresses.find((address) => address.isDefault);

  const [selectedAddressId, setSelectedAddressId] = useState<string | undefined>();

  const activeAddressId = selectedAddressId ?? defaultAddress?._id ?? addresses[0]?._id;

  const activeAddress = addresses.find((address) => address._id === activeAddressId);

  /*
   * ============================================================
   * PAYMENT METHOD
   * ============================================================
   */

  const [paymentMethod, setPaymentMethod] = useState<CheckoutPaymentMethod>("COD");

  /*
   * ============================================================
   * ADDRESS FORM
   * ============================================================
   */

  const [showAddressForm, setShowAddressForm] = useState(false);

  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  /*
   * ============================================================
   * LOCAL ERROR
   * ============================================================
   */

  const [localError, setLocalError] = useState("");

  /*
   * ============================================================
   * BUY NOW PRODUCT
   * ============================================================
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
   * ============================================================
   * CHECKOUT PAYLOAD
   * ============================================================
   *
   * Only addressId, paymentMethod and optional buyNow are sent.
   *
   * Financial values are always calculated by the server.
   * ============================================================
   */

  const checkoutPayload = useMemo<CheckoutPayload | null>(() => {
    if (!activeAddressId) {
      return null;
    }

    if (isBuyNow) {
      if (!productId || !variantId || !buyNowQuantity) {
        return null;
      }

      return {
        addressId: activeAddressId,
        paymentMethod,
        buyNow: {
          productId,
          variantId,
          quantity: buyNowQuantity,
        },
      };
    }

    return {
      addressId: activeAddressId,
      paymentMethod,
    };
  }, [activeAddressId, isBuyNow, paymentMethod, productId, variantId, buyNowQuantity]);

  /*
   * ============================================================
   * CHECKOUT PREVIEW
   * ============================================================
   *
   * Read-only, server-authoritative checkout quote.
   *
   * No order is created here.
   * ============================================================
   */

  const {
    data: checkoutPreviewResponse,
    isLoading: isLoadingCheckoutPreview,
    isFetching: isFetchingCheckoutPreview,
    isError: isCheckoutPreviewError,
  } = useGetCheckoutPreviewQuery(checkoutPayload as CheckoutPayload, {
    skip: !checkoutPayload,
  });

  const checkoutPreview = checkoutPreviewResponse?.data;

  /*
   * ============================================================
   * CHECKOUT ORDER CREATION
   * ============================================================
   */

  const { createCheckout, isCreatingCheckout, checkoutError } = useCheckout();

  /*
   * ============================================================
   * PAYMENT
   * ============================================================
   */

  const [initiatePayment, { isLoading: isInitiatingPayment, error: paymentError }] =
    useInitiatePaymentMutation();

  /*
   * ============================================================
   * PAYMENT ERROR MESSAGE
   * ============================================================
   */

  const paymentErrorMessage = useMemo(() => {
    if (!paymentError) {
      return "";
    }

    if (typeof paymentError === "object" && paymentError !== null && "data" in paymentError) {
      const data = paymentError.data;

      if (
        typeof data === "object" &&
        data !== null &&
        "message" in data &&
        typeof data.message === "string"
      ) {
        return data.message;
      }
    }

    return "Unable to start the payment. Please try again.";
  }, [paymentError]);

  /*
   * ============================================================
   * PREVIEW STATE
   * ============================================================
   */

  const isPreviewLoading = isLoadingCheckoutPreview || isFetchingCheckoutPreview;

  const hasCheckoutPreview = Boolean(checkoutPreview);

  /*
   * ============================================================
   * SAVE ADDRESS
   * ============================================================
   */

  const handleSaveAddress = async (data: CreateAddressPayload | UpdateAddressPayload) => {
    setLocalError("");

    try {
      if (editingAddress) {
        const response = await updateAddress(editingAddress._id, data as UpdateAddressPayload);

        if (response?.data?._id) {
          setSelectedAddressId(response.data._id);
        }
      } else {
        const response = await createAddress(data as CreateAddressPayload);

        const newAddressId = response.data?._id;

        if (newAddressId) {
          setSelectedAddressId(newAddressId);
        }
      }

      setEditingAddress(null);
      setShowAddressForm(false);
    } catch (error) {
      console.error("Failed to save address:", error);

      throw error;
    }
  };

  /*
   * ============================================================
   * EDIT ADDRESS
   * ============================================================
   */

  const handleEditAddress = (address: Address) => {
    setEditingAddress(address);
    setShowAddressForm(true);
    setLocalError("");
  };

  /*
   * ============================================================
   * CANCEL ADDRESS FORM
   * ============================================================
   */

  const handleCancelAddressForm = () => {
    setEditingAddress(null);
    setShowAddressForm(false);
    setLocalError("");
  };

  /*
   * ============================================================
   * SELECT ADDRESS
   * ============================================================
   */

  const handleSelectAddress = (addressId: string) => {
    setSelectedAddressId(addressId);
    setLocalError("");
  };

  /*
   * ============================================================
   * DELETE ADDRESS
   * ============================================================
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
   * ============================================================
   * SET DEFAULT ADDRESS
   * ============================================================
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
   * ============================================================
   * PLACE ORDER
   * ============================================================
   */

  const handleCheckout = async () => {
    setLocalError("");

    /*
     * ----------------------------------------------------------
     * ADDRESS VALIDATION
     * ----------------------------------------------------------
     */

    if (!activeAddressId) {
      setLocalError("Please select a delivery address.");
      return;
    }

    /*
     * ----------------------------------------------------------
     * BUY NOW VALIDATION
     * ----------------------------------------------------------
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
     * ----------------------------------------------------------
     * CART VALIDATION
     * ----------------------------------------------------------
     */

    if (!isBuyNow && cartItems.length === 0) {
      setLocalError("Your cart is empty.");
      return;
    }

    /*
     * ----------------------------------------------------------
     * PREVIEW VALIDATION
     * ----------------------------------------------------------
     *
     * Never create an order without a valid server quote.
     * ----------------------------------------------------------
     */

    if (!checkoutPayload || !checkoutPreview || isCheckoutPreviewError || isPreviewLoading) {
      setLocalError("Unable to calculate your order total. Please try again.");
      return;
    }

    /*
     * ----------------------------------------------------------
     * CREATE ORDER
     * ----------------------------------------------------------
     */

    try {
      const response = await createCheckout(checkoutPayload);

      const order = response.data;
      const orderId = order?._id;

      if (!orderId) {
        setLocalError("Order could not be created. Please try again.");
        return;
      }

      /*
       * ========================================================
       * NORMAL COD
       * ========================================================
       */

      if (order.paymentMethod === "COD" && order.advanceAmount <= 0) {
        router.push(`/orders/${orderId}?created=true`);
        return;
      }

      /*
       * ========================================================
       * COD + ADVANCE
       * ========================================================
       */

      if (order.paymentMethod === "COD" && order.advanceAmount > 0) {
        const paymentResponse = await initiatePayment({
          orderId,
        }).unwrap();

        const paymentUrl = paymentResponse.data?.paymentUrl;

        if (!paymentUrl) {
          setLocalError("Advance payment could not be initiated. Please try again.");
          return;
        }

        window.location.href = paymentUrl;
        return;
      }

      /*
       * ========================================================
       * FULL DIGITAL PAYMENT
       * ========================================================
       */

      if (order.paymentMethod === "SSLCOMMERZ" || order.paymentMethod === "BKASH") {
        const paymentResponse = await initiatePayment({
          orderId,
        }).unwrap();

        const paymentUrl = paymentResponse.data?.paymentUrl;

        if (!paymentUrl) {
          setLocalError("Payment could not be initiated. Please try again.");
          return;
        }

        window.location.href = paymentUrl;
        return;
      }

      /*
       * --------------------------------------------------------
       * SAFETY FALLBACK
       * --------------------------------------------------------
       */

      setLocalError("Unsupported payment method. Please try again.");
    } catch (error) {
      console.error("Checkout failed:", error);

      setLocalError("Unable to complete checkout. Please try again.");
    }
  };

  /*
   * ============================================================
   * LOADING
   * ============================================================
   */

  if (isAddressLoading || (!isBuyNow && isCartLoading) || (isBuyNow && isBuyNowProductLoading)) {
    return <CheckoutLoading />;
  }

  /*
   * ============================================================
   * BUY NOW PRODUCT ERROR
   * ============================================================
   */

  if (isBuyNow && (isBuyNowProductError || !buyNowProduct || !buyNowVariant)) {
    return (
      <main className="flex min-h-[500px] items-center justify-center px-4">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FDF0EF] text-[#B44A43]">
            <AlertCircle size={25} />
          </div>

          <h1 className="mt-4 text-lg font-semibold text-[var(--color-text)]">
            Product unavailable
          </h1>

          <p className="mt-1 text-sm text-[#7A8A80]">
            This product or variant could not be loaded.
          </p>

          <Link
            href="/shop"
            className="mt-5 inline-flex rounded-xl bg-[var(--color-primary)] px-5 py-3 text-sm font-medium text-white hover:bg-[#24543E]"
          >
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  /*
   * ============================================================
   * CART ERROR
   * ============================================================
   */

  if (!isBuyNow && cartError) {
    return (
      <main className="flex min-h-[500px] items-center justify-center px-4">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FDF0EF] text-[#B44A43]">
            <AlertCircle size={25} />
          </div>

          <h1 className="mt-4 text-lg font-semibold text-[var(--color-text)]">
            Unable to load cart
          </h1>

          <p className="mt-1 text-sm text-[#7A8A80]">Please refresh the page and try again.</p>
        </div>
      </main>
    );
  }

  /*
   * ============================================================
   * EMPTY CART
   * ============================================================
   */

  if (!isBuyNow && cartItems.length === 0) {
    return (
      <main className="flex min-h-[500px] items-center justify-center px-4">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F1EC] text-[var(--color-primary)]">
            <ShoppingBag size={25} />
          </div>

          <h1 className="mt-4 text-lg font-semibold text-[var(--color-text)]">
            Your cart is empty
          </h1>

          <p className="mt-1 text-sm text-[#7A8A80]">
            Add some products before proceeding to checkout.
          </p>

          <Link
            href="/shop"
            className="mt-5 inline-flex rounded-xl bg-[var(--color-primary)] px-5 py-3 text-sm font-medium text-white hover:bg-[#24543E]"
          >
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  /*
   * ============================================================
   * DERIVED CHECKOUT UI STATE
   * ============================================================
   */

  const isCodAdvanceRequired =
    paymentMethod === "COD" && Boolean(checkoutPreview?.codAdvance.required);

  const canPlaceOrder =
    !showAddressForm &&
    Boolean(activeAddressId) &&
    hasCheckoutPreview &&
    !isPreviewLoading &&
    !isCheckoutPreviewError &&
    (!isBuyNow || Boolean(buyNowVariant));

  /*
   * ============================================================
   * SHIPPING DISPLAY DATA
   * ============================================================
   */

  const shippingZone = checkoutPreview?.shippingZone;

  const shippingZoneLabel = shippingZone
    ? getShippingZoneLabel(shippingZone.type)
    : "Delivery Zone";

  const estimatedDeliveryLabel = shippingZone
    ? getEstimatedDeliveryLabel(
        shippingZone.estimatedDelivery.minDays,
        shippingZone.estimatedDelivery.maxDays
      )
    : null;

  const isFreeDelivery = Boolean(checkoutPreview?.freeDelivery?.eligible);

  const customerShippingCharge = checkoutPreview?.customerShippingCharge ?? 0;

  /*
   * ============================================================
   * MAIN CHECKOUT
   * ============================================================
   */

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* ========================================================
          HEADER
      ======================================================== */}

      <div className="mb-7">
        <Link
          href="/cart"
          className="inline-flex items-center gap-1.5 text-sm text-[#6F8075] transition-colors hover:text-[var(--color-primary)]"
        >
          <ArrowLeft size={16} />
          Back to Cart
        </Link>

        <h1 className="mt-4 text-2xl font-semibold text-[var(--color-text)] sm:text-3xl">
          Checkout
        </h1>

        <p className="mt-1 text-sm text-[#7A8A80]">
          {isBuyNow
            ? "Complete your purchase with your selected product."
            : "Review your order, delivery address, and payment method."}
        </p>
      </div>

      {/* ========================================================
          ERROR
      ======================================================== */}

      {(localError || addressError || checkoutError || paymentErrorMessage) && (
        <div className="mb-6 flex items-start gap-3 rounded-xl bg-[#FDF0EF] px-4 py-3 text-sm text-[#B44A43]">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />

          <span>
            {localError ||
              paymentErrorMessage ||
              "Something went wrong. Please check your information and try again."}
          </span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        {/* ======================================================
            LEFT
        ====================================================== */}

        <div className="space-y-6">
          {/* ====================================================
              ADDRESS
          ==================================================== */}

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

          {/* ====================================================
              DELIVERY
          ==================================================== */}

          {!showAddressForm && activeAddress && (
            <section className="rounded-2xl border border-[#E8ECE8] bg-white p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F1EC] text-[var(--color-primary)]">
                  <Truck size={19} strokeWidth={1.8} />
                </div>

                <div className="min-w-0">
                  <h2 className="text-lg font-semibold text-[var(--color-text)]">Delivery</h2>

                  <p className="mt-1 text-sm text-[#7A8A80]">
                    Delivery details are determined automatically from your selected address.
                  </p>
                </div>
              </div>

              {/* ------------------------------------------------
                    SHIPPING DETAILS
                ------------------------------------------------ */}

              <div className="mt-5 overflow-hidden rounded-xl border border-[#E8ECE8] bg-[#F8FBF9]">
                {/* ----------------------------------------------
                      DELIVERY ZONE
                  ---------------------------------------------- */}

                <div className="p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-[#7A8A80]">
                        Delivery Zone
                      </p>

                      {isPreviewLoading ? (
                        <div className="mt-2 h-6 w-40 animate-pulse rounded bg-[#E8ECE8]" />
                      ) : checkoutPreview ? (
                        <p className="mt-1 text-base font-semibold text-[#334139]">
                          {shippingZoneLabel}
                        </p>
                      ) : (
                        <p className="mt-2 text-sm text-[#9AA59E]">
                          Select an address to determine your delivery zone.
                        </p>
                      )}
                    </div>

                    {checkoutPreview && !isPreviewLoading && (
                      <span className="shrink-0 rounded-full bg-[#E8F1EC] px-3 py-1.5 text-xs font-medium text-[var(--color-primary)]">
                        Automatically assigned
                      </span>
                    )}
                  </div>
                </div>

                {/* ----------------------------------------------
                      ESTIMATED DELIVERY + CHARGE
                  ---------------------------------------------- */}

                {checkoutPreview && !isPreviewLoading && (
                  <div className="grid border-t border-[#E8ECE8] sm:grid-cols-2">
                    <div className="flex items-start gap-3 p-4 sm:p-5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[var(--color-primary)]">
                        <CalendarDays size={17} />
                      </div>

                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-[#7A8A80]">
                          Estimated Delivery
                        </p>

                        <p className="mt-1 text-sm font-semibold text-[#334139]">
                          {estimatedDeliveryLabel}
                        </p>
                      </div>
                    </div>

                    {/* ------------------------------------------
                            CUSTOMER SHIPPING CHARGE
                        ------------------------------------------ */}

                    <div className="border-t border-[#E8ECE8] p-4 sm:border-l sm:border-t-0 sm:p-5">
                      <p className="text-xs font-medium uppercase tracking-wide text-[#7A8A80]">
                        Delivery Charge
                      </p>

                      {isFreeDelivery ? (
                        <div className="mt-1">
                          <p className="text-sm font-semibold text-[var(--color-primary)]">
                            Free Delivery
                          </p>

                          <p className="mt-0.5 text-xs text-[#7A8A80]">
                            Your order qualifies for free delivery.
                          </p>
                        </div>
                      ) : (
                        <p className="mt-1 text-sm font-semibold text-[#334139]">
                          ৳{customerShippingCharge.toLocaleString("en-BD")}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* ----------------------------------------------
                      STANDARD CHARGE NOTE
                  ---------------------------------------------- */}

                {checkoutPreview &&
                  !isPreviewLoading &&
                  isFreeDelivery &&
                  shippingZone &&
                  shippingZone.deliveryCharge > 0 && (
                    <div className="border-t border-[#E8ECE8] px-4 py-3 sm:px-5">
                      <p className="text-xs leading-5 text-[#7A8A80]">
                        Standard delivery charge for{" "}
                        <span className="font-medium text-[#536259]">{shippingZoneLabel}</span> is ৳
                        {shippingZone.deliveryCharge.toLocaleString("en-BD")}, but it has been
                        waived because your order qualifies for free delivery.
                      </p>
                    </div>
                  )}
              </div>

              {/* ------------------------------------------------
                    COD ADVANCE ALERT
                ------------------------------------------------ */}

              {isCodAdvanceRequired && checkoutPreview && (
                <div className="mt-4 rounded-xl border border-[#E8C9C5] bg-[#FDF5F4] p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle size={19} className="mt-0.5 shrink-0 text-[#B44A43]" />

                    <div>
                      <p className="text-sm font-semibold text-[#8F403A]">COD Advance Required</p>

                      <p className="mt-1 text-xs leading-5 text-[#8A6661]">
                        An advance payment of{" "}
                        <span className="font-semibold text-[#8F403A]">
                          ৳{checkoutPreview.codAdvance.amount.toLocaleString("en-BD")}
                        </span>{" "}
                        is required for Cash on Delivery orders for this delivery zone.
                      </p>

                      <p className="mt-2 text-xs leading-5 text-[#8A6661]">
                        The remaining{" "}
                        <span className="font-semibold text-[#8F403A]">
                          ৳{checkoutPreview.codAdvance.codAmount.toLocaleString("en-BD")}
                        </span>{" "}
                        will be collected when your order is delivered.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}
        </div>

        {/* ======================================================
            RIGHT — ORDER SUMMARY
        ====================================================== */}

        <CheckoutOrderSummary
          isBuyNow={isBuyNow}
          buyNowProduct={buyNowProduct}
          buyNowVariant={buyNowVariant}
          buyNowQuantity={buyNowQuantity}
          cartItems={cartItems}
          preview={checkoutPreview}
          paymentMethod={paymentMethod}
          isPreviewLoading={isPreviewLoading}
          isPreviewError={isCheckoutPreviewError}
          isCreatingCheckout={isCreatingCheckout || isInitiatingPayment}
          onPaymentMethodChange={setPaymentMethod}
          onPlaceOrder={handleCheckout}
          canPlaceOrder={canPlaceOrder}
        />
      </div>
    </main>
  );
}

/*
 * ============================================================
 * CHECKOUT PAGE AUTH GATE
 * ============================================================
 *
 * Guest:
 *
 * /checkout
 *      ↓
 * /login?redirect=/checkout
 *      ↓
 * login
 *      ↓
 * merge guest cart
 *      ↓
 * /checkout
 *
 *
 * Buy Now guest:
 *
 * /checkout?productId=...&variantId=...&quantity=...
 *      ↓
 * /login?redirect=<same checkout URL>
 *      ↓
 * login
 *      ↓
 * merge guest cart
 *      ↓
 * original Buy Now checkout URL
 * ============================================================
 */

export default function CheckoutPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { user, isLoading: isAuthLoading } = useAuth();

  /*
   * ============================================================
   * BUY NOW PARAMETERS
   * ============================================================
   */

  const productId = searchParams.get("productId");
  const variantId = searchParams.get("variantId");

  const quantityParam = searchParams.get("quantity");

  const parsedQuantity = Number(quantityParam);

  const buyNowQuantity =
    Number.isInteger(parsedQuantity) && parsedQuantity > 0 ? parsedQuantity : null;

  const isBuyNow = Boolean(productId && variantId && buyNowQuantity);

  /*
   * ============================================================
   * LOGIN REDIRECT
   * ============================================================
   */

  const loginRedirectPath = useMemo(() => {
    const currentParams = new URLSearchParams();

    if (isBuyNow && productId && variantId && buyNowQuantity) {
      currentParams.set("productId", productId);

      currentParams.set("variantId", variantId);

      currentParams.set("quantity", String(buyNowQuantity));
    }

    const checkoutPath =
      currentParams.toString().length > 0 ? `/checkout?${currentParams.toString()}` : "/checkout";

    return `/login?redirect=${encodeURIComponent(checkoutPath)}`;
  }, [isBuyNow, productId, variantId, buyNowQuantity]);

  /*
   * ============================================================
   * AUTH REDIRECT EFFECT
   * ============================================================
   */

  useEffect(() => {
    if (isAuthLoading) {
      return;
    }

    if (user) {
      return;
    }

    router.replace(loginRedirectPath);
  }, [isAuthLoading, user, router, loginRedirectPath]);

  /*
   * ============================================================
   * AUTH LOADING / REDIRECTING
   * ============================================================
   *
   * Do not render authenticated checkout hooks while:
   *
   * - authentication state is loading
   * - user is not authenticated
   *
   * This is important because useAddresses(),
   * useGetCheckoutPreviewQuery(), etc. are authenticated APIs.
   * ============================================================
   */

  if (isAuthLoading || !user) {
    return <CheckoutLoading />;
  }

  /*
   * ============================================================
   * AUTHENTICATED CHECKOUT
   * ============================================================
   */

  return (
    <AuthenticatedCheckoutContent
      productId={productId}
      variantId={variantId}
      buyNowQuantity={buyNowQuantity}
      isBuyNow={isBuyNow}
    />
  );
}
