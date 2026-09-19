import { baseApi } from '@/store/api/baseApi';

import type {
  GetDistrictLocationsResponse,
  GetDistrictsResponse,
} from '../types/adminLocation.types';

export const adminLocationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllDistricts: builder.query<GetDistrictsResponse, void>({
      query: () => ({
        url: '/locations/all-districts',
        method: 'GET',
      }),

      providesTags: [{ type: 'Shipping', id: 'DISTRICT_LIST' }],
    }),

    getDistrictLocations: builder.query<GetDistrictLocationsResponse, string>({
      query: (districtId) => ({
        url: '/locations/district-locations',
        method: 'GET',
        params: {
          districtId,
        },
      }),

      providesTags: (_result, _error, districtId) => [
        {
          type: 'Shipping',
          id: `DISTRICT_LOCATIONS_${districtId}`,
        },
      ],
    }),
  }),

  overrideExisting: false,
});

export const { useGetAllDistrictsQuery, useGetDistrictLocationsQuery } = adminLocationApi;
