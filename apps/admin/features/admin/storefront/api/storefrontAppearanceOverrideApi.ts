import { baseApi } from '@/store/api/baseApi';

import type {
  AppearanceOverrideResponse,
  AppearanceOverrideMutationResponse,
  DeleteAppearanceOverrideResponse,
  CreateAppearanceOverrideInput,
  UpdateAppearanceOverrideInput,
  SearchAppearanceTargetsQuery,
  SearchAppearanceTargetsResponse,
} from '../types/storefront-appearance-override.types';

export const storefrontAppearanceOverrideApi =
  baseApi.injectEndpoints({
    endpoints: (builder) => ({
      /*
       * ========================================================
       * GET ONE
       * ========================================================
       */

      getAppearanceOverride: builder.query<
        AppearanceOverrideResponse,
        {
          targetType: SearchAppearanceTargetsQuery['targetType'];
          targetId: string;
        }
      >({
        query: ({
          targetType,
          targetId,
        }) => ({
          url: `/appearance-overrides/${targetType}/${targetId}`,
          method: 'GET',
        }),

        providesTags: (_result, _error, arg) => [
          {
            type: 'AppearanceOverride',
            id: `${arg.targetType}:${arg.targetId}`,
          },
        ],
      }),

      /*
       * ========================================================
       * CREATE / UPSERT
       * ========================================================
       */

      upsertAppearanceOverride: builder.mutation<
        AppearanceOverrideMutationResponse,
        CreateAppearanceOverrideInput
      >({
        query: (body) => ({
          url: '/appearance-overrides',
          method: 'POST',
          body,
        }),

        invalidatesTags: (_result, _error, arg) => [
          {
            type: 'AppearanceOverride',
            id: `${arg.targetType}:${arg.targetId}`,
          },
          {
            type: 'AppearanceOverride',
            id: 'LIST',
          },
          {
            type: 'AppearanceOverride',
            id: 'TARGET_SEARCH',
          },
        ],
      }),

      /*
       * ========================================================
       * UPDATE
       * ========================================================
       */

      updateAppearanceOverride: builder.mutation<
        AppearanceOverrideMutationResponse,
        UpdateAppearanceOverrideInput
      >({
        query: ({
          targetType,
          targetId,
          styles,
          isActive,
        }) => ({
          url: `/appearance-overrides/${targetType}/${targetId}`,
          method: 'PATCH',
          body: {
            ...(styles !== undefined
              ? { styles }
              : {}),
            ...(isActive !== undefined
              ? { isActive }
              : {}),
          },
        }),

        invalidatesTags: (_result, _error, arg) => [
          {
            type: 'AppearanceOverride',
            id: `${arg.targetType}:${arg.targetId}`,
          },
          {
            type: 'AppearanceOverride',
            id: 'LIST',
          },
          {
            type: 'AppearanceOverride',
            id: 'TARGET_SEARCH',
          },
        ],
      }),

      /*
       * ========================================================
       * DELETE / RESET
       * ========================================================
       */

      deleteAppearanceOverride: builder.mutation<
        DeleteAppearanceOverrideResponse,
        {
          targetType: SearchAppearanceTargetsQuery['targetType'];
          targetId: string;
        }
      >({
        query: ({
          targetType,
          targetId,
        }) => ({
          url: `/appearance-overrides/${targetType}/${targetId}`,
          method: 'DELETE',
        }),

        invalidatesTags: (_result, _error, arg) => [
          {
            type: 'AppearanceOverride',
            id: `${arg.targetType}:${arg.targetId}`,
          },
          {
            type: 'AppearanceOverride',
            id: 'LIST',
          },
          {
            type: 'AppearanceOverride',
            id: 'TARGET_SEARCH',
          },
        ],
      }),

      /*
       * ========================================================
       * SEARCH TARGET ENTITIES
       * ========================================================
       *
       * Supported target types:
       * - product
       * - banner
       * - bundle
       * - category
       * - brand
       */

      searchAppearanceTargets: builder.query<
        SearchAppearanceTargetsResponse,
        SearchAppearanceTargetsQuery
      >({
        query: ({
          targetType,
          search,
          limit = 20,
        }) => ({
          url: '/appearance-overrides/search',
          method: 'GET',
          params: {
            targetType,
            ...(search?.trim()
              ? { search: search.trim() }
              : {}),
            limit,
          },
        }),

        providesTags: [
          {
            type: 'AppearanceOverride',
            id: 'TARGET_SEARCH',
          },
        ],
      }),
    }),

    overrideExisting: false,
  });

export const {
  useGetAppearanceOverrideQuery,
  useLazyGetAppearanceOverrideQuery,
  useUpsertAppearanceOverrideMutation,
  useUpdateAppearanceOverrideMutation,
  useDeleteAppearanceOverrideMutation,
  useSearchAppearanceTargetsQuery,
  useLazySearchAppearanceTargetsQuery,
} = storefrontAppearanceOverrideApi;