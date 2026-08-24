"use client";

import {
  useGetPaymentByTransactionIdQuery,
  useInitiatePaymentMutation,
} from "@/store/api/paymentApi";

/*
 * ============================================================
 * INITIATE PAYMENT
 * ============================================================
 */

export const useInitiatePayment = () => {
  const [initiatePayment, mutation] = useInitiatePaymentMutation();

  return {
    initiatePayment,

    isLoading: mutation.isLoading,
    isError: mutation.isError,
    error: mutation.error,
    data: mutation.data,

    reset: mutation.reset,
  };
};

/*
 * ============================================================
 * PAYMENT DETAILS
 * ============================================================
 */

export const usePaymentDetails = (transactionId?: string) => {
  const query = useGetPaymentByTransactionIdQuery(transactionId ?? "", {
    skip: !transactionId,
  });

  return {
    payment: query.data?.data,

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
  };
};
