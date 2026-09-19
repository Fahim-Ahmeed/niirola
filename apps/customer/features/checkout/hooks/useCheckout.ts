"use client";

import { useCreateCheckoutMutation, useGetCheckoutPreviewQuery } from "@/store/api/checkoutApi";

import type {
  CheckoutPayload,
  CheckoutPreviewResponse,
  CheckoutResponse,
} from "@/features/checkout/types/checkout.types";

export function useCheckout(previewPayload?: CheckoutPayload, skipPreview = false) {
  const [createCheckoutMutation, checkoutState] = useCreateCheckoutMutation();

  const previewState = useGetCheckoutPreviewQuery(previewPayload as CheckoutPayload, {
    skip: skipPreview || !previewPayload,
  });

  const createCheckout = async (payload: CheckoutPayload): Promise<CheckoutResponse> => {
    return createCheckoutMutation(payload).unwrap();
  };

  const preview: CheckoutPreviewResponse["data"] | undefined = previewState.data?.data;

  return {
    /* ==========================================
     * CHECKOUT CREATE
     * ========================================== */

    createCheckout,

    isCreatingCheckout: checkoutState.isLoading,

    checkoutError: checkoutState.error,

    resetCheckout: checkoutState.reset,

    /* ==========================================
     * CHECKOUT PREVIEW
     * ========================================== */

    preview,

    isPreviewLoading: previewState.isLoading || previewState.isFetching,

    isPreviewError: Boolean(previewState.error),

    previewError: previewState.error,

    refetchPreview: previewState.refetch,
  };
}
