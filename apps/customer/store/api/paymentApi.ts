import { baseApi } from "@/store/api/baseApi";

import type {
  InitiatePaymentRequest,
  InitiatePaymentResponse,
  PaymentDetailsResponse,
} from "@/features/payment/types/payment.types";

export const paymentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*
     * ============================================================
     * INITIATE PAYMENT
     * ============================================================
     */

    initiatePayment: builder.mutation<InitiatePaymentResponse, InitiatePaymentRequest>({
      query: (body) => ({
        url: "/payment/initiate",
        method: "POST",
        body,
      }),

      invalidatesTags: (_result, _error, { orderId }) => [
        "Order",
        {
          type: "Order",
          id: orderId,
        },
      ],
    }),

    /*
     * ============================================================
     * GET PAYMENT DETAILS
     * ============================================================
     *
     * Used by:
     *
     * /payment/success
     * /payment/fail
     * /payment/cancel
     *
     * Transaction ID comes from SSLCommerz redirect.
     */

    getPaymentByTransactionId: builder.query<PaymentDetailsResponse, string>({
      query: (transactionId) => ({
        url: `/payment/transaction/${transactionId}`,
        method: "GET",
      }),

      providesTags: (_result, _error, transactionId) => [
        {
          type: "Payment",
          id: transactionId,
        },
      ],
    }),
  }),

  overrideExisting: false,
});

export const { useInitiatePaymentMutation, useGetPaymentByTransactionIdQuery } = paymentApi;
