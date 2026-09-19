import type {
  CheckoutPayload,
  CheckoutPreviewResponse,
  CheckoutResponse,
} from "@/features/checkout/types/checkout.types";

import { baseApi } from "./baseApi";

export const checkoutApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*
     * ==========================================
     * CHECKOUT PREVIEW
     * POST /checkout/preview
     * ==========================================
     *
     * Calculates the server-authoritative checkout
     * quote without creating an Order.
     *
     * Returns:
     * - subtotal
     * - discount
     * - shipping zone
     * - delivery charge
     * - free delivery eligibility
     * - total
     * - COD advance
     * - remaining COD
     *
     * No financial values are sent from the frontend
     * other than the selected payment method.
     */

    getCheckoutPreview: builder.query<CheckoutPreviewResponse, CheckoutPayload>({
      query: (body) => ({
        url: "/checkout/preview",
        method: "POST",
        body,
      }),
    }),

    /*
     * ==========================================
     * CREATE CHECKOUT / ORDER
     * POST /checkout
     * ==========================================
     *
     * Existing order-creation flow.
     */

    createCheckout: builder.mutation<CheckoutResponse, CheckoutPayload>({
      query: (body) => ({
        url: "/checkout",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const { useGetCheckoutPreviewQuery, useCreateCheckoutMutation } = checkoutApi;
