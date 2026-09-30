
import { baseApi } from '@/store/api/baseApi';

import type {
  StorefrontSettingsResponse,
  UpdateStorefrontSettingsInput,
} from '../types/storefront-settings.types';

export const storefrontSettingsApi =
  baseApi.injectEndpoints({
    endpoints: (builder) => ({
      /*
       * ======================================================
       * GET ADMIN SETTINGS
       * ======================================================
       */

      getAdminStorefrontSettings:
        builder.query<
          StorefrontSettingsResponse,
          void
        >({
          query: () => ({
            url: '/storefront-settings/admin',
            method: 'GET',
          }),

          providesTags: [
            {
              type: 'StorefrontSettings',
              id: 'SETTINGS',
            },
          ],
        }),

      /*
       * ======================================================
       * UPDATE SETTINGS
       * ======================================================
       */

      updateStorefrontSettings:
        builder.mutation<
          StorefrontSettingsResponse,
          UpdateStorefrontSettingsInput
        >({
          query: (body) => ({
            url: '/storefront-settings',
            method: 'PATCH',
            body,
          }),

          invalidatesTags: [
            {
              type: 'StorefrontSettings',
              id: 'SETTINGS',
            },
          ],
        }),
    }),

    overrideExisting: false,
  });

export const {
  useGetAdminStorefrontSettingsQuery,
  useUpdateStorefrontSettingsMutation,
} = storefrontSettingsApi;
