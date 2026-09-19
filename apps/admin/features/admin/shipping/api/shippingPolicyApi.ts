import { baseApi } from '@/store/api/baseApi';

import type {
  CreateShippingPolicyInput,
  ShippingPoliciesResponse,
  ShippingPolicyResponse,
  UpdateShippingPolicyInput,
  UpdateShippingPolicyStatusInput,
} from '../types/shippingPolicy.types';

export const shippingPolicyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /* ---------------------------------------------------------------------- */
    /*                         Customer / Active Policy                       */
    /* ---------------------------------------------------------------------- */

    getShippingPolicy: builder.query<ShippingPolicyResponse, void>({
      query: () => ({
        url: '/shipping-policy',
        method: 'GET',
      }),
      providesTags: [
        {
          type: 'Shipping',
          id: 'SHIPPING_POLICY_ACTIVE',
        },
      ],
    }),

    /* ---------------------------------------------------------------------- */
    /*                         Admin / Policy Collection                      */
    /* ---------------------------------------------------------------------- */

    getShippingPolicies: builder.query<ShippingPoliciesResponse, void>({
      query: () => ({
        url: '/shipping-policies',
        method: 'GET',
      }),
      providesTags: (result) => [
        {
          type: 'Shipping',
          id: 'SHIPPING_POLICIES',
        },
        ...(result?.data ?? []).map((policy) => ({
          type: 'Shipping' as const,
          id: `SHIPPING_POLICY_${policy._id}`,
        })),
      ],
    }),

    /* ---------------------------------------------------------------------- */
    /*                              Get By ID                                 */
    /* ---------------------------------------------------------------------- */

    getShippingPolicyById: builder.query<ShippingPolicyResponse, string>({
      query: (policyId) => ({
        url: `/shipping-policies/${policyId}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, policyId) => [
        {
          type: 'Shipping',
          id: `SHIPPING_POLICY_${policyId}`,
        },
      ],
    }),

    /* ---------------------------------------------------------------------- */
    /*                              Create                                    */
    /* ---------------------------------------------------------------------- */

    createShippingPolicy: builder.mutation<ShippingPolicyResponse, CreateShippingPolicyInput>({
      query: (data) => ({
        url: '/shipping-policies',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: [
        {
          type: 'Shipping',
          id: 'SHIPPING_POLICIES',
        },
        {
          type: 'Shipping',
          id: 'SHIPPING_POLICY_ACTIVE',
        },
      ],
    }),

    /* ---------------------------------------------------------------------- */
    /*                               Update                                    */
    /* ---------------------------------------------------------------------- */

    updateShippingPolicy: builder.mutation<
      ShippingPolicyResponse,
      {
        policyId: string;
        data: UpdateShippingPolicyInput;
      }
    >({
      query: ({ policyId, data }) => ({
        url: `/shipping-policies/${policyId}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_result, _error, { policyId }) => [
        {
          type: 'Shipping',
          id: 'SHIPPING_POLICIES',
        },
        {
          type: 'Shipping',
          id: `SHIPPING_POLICY_${policyId}`,
        },
        {
          type: 'Shipping',
          id: 'SHIPPING_POLICY_ACTIVE',
        },
      ],
    }),

    /* ---------------------------------------------------------------------- */
    /*                           Update Status                                 */
    /* ---------------------------------------------------------------------- */

    updateShippingPolicyStatus: builder.mutation<
      ShippingPolicyResponse,
      {
        policyId: string;
        data: UpdateShippingPolicyStatusInput;
      }
    >({
      query: ({ policyId, data }) => ({
        url: `/shipping-policies/${policyId}/status`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_result, _error, { policyId }) => [
        {
          type: 'Shipping',
          id: 'SHIPPING_POLICIES',
        },
        {
          type: 'Shipping',
          id: `SHIPPING_POLICY_${policyId}`,
        },
        {
          type: 'Shipping',
          id: 'SHIPPING_POLICY_ACTIVE',
        },
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetShippingPolicyQuery,
  useGetShippingPoliciesQuery,
  useGetShippingPolicyByIdQuery,
  useCreateShippingPolicyMutation,
  useUpdateShippingPolicyMutation,
  useUpdateShippingPolicyStatusMutation,
} = shippingPolicyApi;
