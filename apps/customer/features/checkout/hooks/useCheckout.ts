"use client";

import { useCreateCheckoutMutation } from "@/store/api/checkoutApi";

import type { CheckoutPayload } from "@/features/checkout/types/checkout.types";

export function useCheckout() {
  const [createCheckoutMutation, checkoutState] = useCreateCheckoutMutation();

  /*
   * ==========================================
   * CREATE CHECKOUT
   * ==========================================
   */

  const createCheckout = async (payload: CheckoutPayload) => {
    return createCheckoutMutation(payload).unwrap();
  };

  return {
    /*
     * ==========================================
     * ACTIONS
     * ==========================================
     */

    createCheckout,

    /*
     * ==========================================
     * MUTATION STATE
     * ==========================================
     */

    isCreatingCheckout: checkoutState.isLoading,

    /*
     * ==========================================
     * MUTATION ERROR
     * ==========================================
     */

    checkoutError: checkoutState.error,

    /*
     * ==========================================
     * RESET
     * ==========================================
     */

    resetCheckout: checkoutState.reset,
  };
}
