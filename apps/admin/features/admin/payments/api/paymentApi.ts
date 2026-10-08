import { baseApi } from '@/store/api/baseApi';

import type {
  AdminPaymentDetail,
  AdminPaymentsQuery,
  AdminPaymentsResponse,
} from '../types/payment.types';

interface AdminPaymentsApiResponse {
  success: boolean;
  message?: string;
  data: AdminPaymentsResponse;
}

interface AdminPaymentApiResponse {
  success: boolean;
  message?: string;
  data: AdminPaymentDetail;
}

export const paymentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ============================================================
    // GET ADMIN PAYMENTS
    // ============================================================

    getAdminPayments: builder.query<
      AdminPaymentsResponse,
      AdminPaymentsQuery | void
    >({
      query: (params = {}) => ({
        url: '/admin/payments',
        method: 'GET',
        params: {
          ...params,
        },
      }),

      transformResponse: (
        response: AdminPaymentsApiResponse,
      ) => response.data,

      providesTags: (result) =>
        result
          ? [
              ...result.items.map((item) => ({
                type: 'Payment' as const,
                id: item._id,
              })),
              {
                type: 'Payment' as const,
                id: 'LIST',
              },
            ]
          : [
              {
                type: 'Payment' as const,
                id: 'LIST',
              },
            ],
    }),

    // ============================================================
    // GET ADMIN PAYMENT DETAILS
    // ============================================================

    getAdminPaymentById: builder.query<
      AdminPaymentDetail,
      string
    >({
      query: (paymentId) => ({
        url: `/admin/payments/${paymentId}`,
        method: 'GET',
      }),

      transformResponse: (
        response: AdminPaymentApiResponse,
      ) => response.data,

      providesTags: (_result, _error, paymentId) => [
        {
          type: 'Payment',
          id: paymentId,
        },
      ],
    }),
  }),
});

export const {
  useGetAdminPaymentsQuery,
  useGetAdminPaymentByIdQuery,
} = paymentApi;