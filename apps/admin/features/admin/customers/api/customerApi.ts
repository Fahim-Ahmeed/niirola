import { baseApi } from '@/store/api/baseApi';

import type {
  Customer,
  CustomerDetails,
  CustomerListResponse,
  GetCustomersParams,
} from '../types/customer.types';

export const customerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ------------------------------------
    // Get Customers
    // ------------------------------------

    getCustomers: builder.query<CustomerListResponse, GetCustomersParams | undefined>({
      query: (params) => ({
        url: '/customers/admin',
        method: 'GET',
        params,
      }),

      transformResponse: (response: {
        success: boolean;
        message: string;
        data: CustomerListResponse;
      }) => response.data,

      providesTags: (result) =>
        result
          ? [
              ...result.items.map((customer) => ({
                type: 'User' as const,
                id: customer.id,
              })),
              { type: 'User' as const, id: 'LIST' },
            ]
          : [{ type: 'User' as const, id: 'LIST' }],
    }),

    // ------------------------------------
    // Get Customer Details
    // ------------------------------------

    getCustomerById: builder.query<CustomerDetails, string>({
      query: (customerId) => ({
        url: `/customers/admin/${customerId}`,
        method: 'GET',
      }),
      transformResponse: (response: { success: boolean; message: string; data: CustomerDetails }) =>
        response.data,
      providesTags: (_result, _error, customerId) => [{ type: 'User' as const, id: customerId }],
    }),

    // ------------------------------------
    // Activate Customer
    // ------------------------------------

    activateCustomer: builder.mutation<Customer, string>({
      query: (customerId) => ({
        url: `/customers/admin/${customerId}/activate`,
        method: 'PATCH',
      }),
      transformResponse: (response: {
        success: boolean;
        message: string;
        data: {
          customer: Customer;
        };
      }) => response.data.customer,
      invalidatesTags: (_result, _error, customerId) => [
        { type: 'User' as const, id: customerId },
        { type: 'User' as const, id: 'LIST' },
      ],
    }),

    // ------------------------------------
    // Deactivate Customer
    // ------------------------------------

    deactivateCustomer: builder.mutation<Customer, string>({
      query: (customerId) => ({
        url: `/customers/admin/${customerId}/deactivate`,
        method: 'PATCH',
      }),
      transformResponse: (response: {
        success: boolean;
        message: string;
        data: {
          customer: Customer;
        };
      }) => response.data.customer,
      invalidatesTags: (_result, _error, customerId) => [
        { type: 'User' as const, id: customerId },
        { type: 'User' as const, id: 'LIST' },
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetCustomersQuery,
  useGetCustomerByIdQuery,
  useActivateCustomerMutation,
  useDeactivateCustomerMutation,
} = customerApi;
