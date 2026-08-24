import { baseApi } from "./baseApi";

import type { CheckoutResponse, CheckoutPayload } from "@/features/checkout/types/checkout.types";

export const checkoutApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*
     * ==========================================
     * CREATE CHECKOUT / ORDER
     * POST /checkout
     * ==========================================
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

export const { useCreateCheckoutMutation } = checkoutApi;
