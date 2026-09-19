import { baseApi } from '@/store/api/baseApi';

import type {
  CreateShippingZoneLocationRuleInput,
  DeleteShippingZoneLocationRuleResponse,
  MoveShippingZoneLocationRuleInput,
  ShippingZoneLocationRuleResponse,
  ShippingZoneLocationRulesResponse,
  ToggleShippingZoneLocationRuleInput,
  UpdateShippingZoneLocationRuleInput,
} from '../types/shippingLocationRule.types';

export const shippingLocationRuleApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getShippingZoneLocationRules: builder.query<
      ShippingZoneLocationRulesResponse,
      {
        shippingZoneId?: string;
        locationType?: string;
        includeInactive?: boolean;
      } | void
    >({
      query: (params) => ({
        url: '/shipping-zone-location-rules',
        method: 'GET',
        params: {
          shippingZoneId: params?.shippingZoneId,
          locationType: params?.locationType,
          includeInactive: params?.includeInactive,
        },
      }),

      providesTags: (result, _error, params) => [
        {
          type: 'Shipping',
          id: `LOCATION_RULE_LIST_${params?.shippingZoneId ?? 'ALL'}`,
        },

        ...(result?.data ?? []).map((rule) => ({
          type: 'Shipping' as const,
          id: `LOCATION_RULE_${rule._id}`,
        })),
      ],
    }),

    getShippingZoneLocationRuleById: builder.query<ShippingZoneLocationRuleResponse, string>({
      query: (ruleId) => ({
        url: `/shipping-zone-location-rules/${ruleId}`,
        method: 'GET',
      }),

      providesTags: (_result, _error, ruleId) => [
        {
          type: 'Shipping',
          id: `LOCATION_RULE_${ruleId}`,
        },
      ],
    }),

    createShippingZoneLocationRule: builder.mutation<
      ShippingZoneLocationRuleResponse,
      CreateShippingZoneLocationRuleInput
    >({
      query: (data) => ({
        url: '/shipping-zone-location-rules',
        method: 'POST',
        body: data,
      }),

      invalidatesTags: (_result, _error, data) => [
        {
          type: 'Shipping',
          id: `LOCATION_RULE_LIST_${data.shippingZoneId}`,
        },
        {
          type: 'Shipping',
          id: 'LOCATION_RULE_LIST_ALL',
        },
      ],
    }),

    updateShippingZoneLocationRule: builder.mutation<
      ShippingZoneLocationRuleResponse,
      {
        ruleId: string;
        data: UpdateShippingZoneLocationRuleInput;
        shippingZoneId?: string;
      }
    >({
      query: ({ ruleId, data }) => ({
        url: `/shipping-zone-location-rules/${ruleId}`,
        method: 'PATCH',
        body: data,
      }),

      invalidatesTags: (_result, _error, { ruleId, shippingZoneId }) => [
        {
          type: 'Shipping',
          id: `LOCATION_RULE_${ruleId}`,
        },

        {
          type: 'Shipping',
          id: 'LOCATION_RULE_LIST_ALL',
        },

        ...(shippingZoneId
          ? [
              {
                type: 'Shipping' as const,
                id: `LOCATION_RULE_LIST_${shippingZoneId}`,
              },
            ]
          : []),
      ],
    }),

    moveShippingZoneLocationRule: builder.mutation<
      ShippingZoneLocationRuleResponse,
      {
        ruleId: string;
        data: MoveShippingZoneLocationRuleInput;
        sourceShippingZoneId?: string;
      }
    >({
      query: ({ ruleId, data }) => ({
        url: `/shipping-zone-location-rules/${ruleId}/move`,
        method: 'PATCH',
        body: data,
      }),

      invalidatesTags: (_result, _error, { ruleId, sourceShippingZoneId, data }) => [
        {
          type: 'Shipping',
          id: `LOCATION_RULE_${ruleId}`,
        },

        {
          type: 'Shipping',
          id: 'LOCATION_RULE_LIST_ALL',
        },

        ...(sourceShippingZoneId
          ? [
              {
                type: 'Shipping' as const,
                id: `LOCATION_RULE_LIST_${sourceShippingZoneId}`,
              },
            ]
          : []),

        {
          type: 'Shipping',
          id: `LOCATION_RULE_LIST_${data.targetShippingZoneId}`,
        },
      ],
    }),

    toggleShippingZoneLocationRule: builder.mutation<
      ShippingZoneLocationRuleResponse,
      {
        ruleId: string;
        data: ToggleShippingZoneLocationRuleInput;
        shippingZoneId?: string;
      }
    >({
      query: ({ ruleId, data }) => ({
        url: `/shipping-zone-location-rules/${ruleId}/status`,
        method: 'PATCH',
        body: data,
      }),

      invalidatesTags: (_result, _error, { ruleId, shippingZoneId }) => [
        {
          type: 'Shipping',
          id: `LOCATION_RULE_${ruleId}`,
        },

        {
          type: 'Shipping',
          id: 'LOCATION_RULE_LIST_ALL',
        },

        ...(shippingZoneId
          ? [
              {
                type: 'Shipping' as const,
                id: `LOCATION_RULE_LIST_${shippingZoneId}`,
              },
            ]
          : []),
      ],
    }),

    deleteShippingZoneLocationRule: builder.mutation<
      DeleteShippingZoneLocationRuleResponse,
      {
        ruleId: string;
        shippingZoneId?: string;
      }
    >({
      query: ({ ruleId }) => ({
        url: `/shipping-zone-location-rules/${ruleId}`,
        method: 'DELETE',
      }),

      invalidatesTags: (_result, _error, { shippingZoneId }) => [
        {
          type: 'Shipping',
          id: 'LOCATION_RULE_LIST_ALL',
        },

        ...(shippingZoneId
          ? [
              {
                type: 'Shipping' as const,
                id: `LOCATION_RULE_LIST_${shippingZoneId}`,
              },
            ]
          : []),
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetShippingZoneLocationRulesQuery,
  useGetShippingZoneLocationRuleByIdQuery,
  useCreateShippingZoneLocationRuleMutation,
  useUpdateShippingZoneLocationRuleMutation,
  useMoveShippingZoneLocationRuleMutation,
  useToggleShippingZoneLocationRuleMutation,
  useDeleteShippingZoneLocationRuleMutation,
} = shippingLocationRuleApi;
