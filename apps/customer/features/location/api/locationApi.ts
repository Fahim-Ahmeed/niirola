import { baseApi } from "@/store/api/baseApi";

import type {
  GetAreasResponse,
  GetDistrictLocationsResponse,
  GetDistrictsResponse,
} from "../types/location.types";

export const locationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*
     * ==========================================
     * ALL DISTRICTS
     * ==========================================
     *
     * Customer address flow starts directly
     * from district.
     */
    getAllDistricts: builder.query<GetDistrictsResponse, void>({
      query: () => "/locations/all-districts",
    }),

    /*
     * ==========================================
     * DISTRICT LOCATIONS
     * ==========================================
     *
     * Returns both:
     * - Upazilas
     * - Thanas
     */
    getDistrictLocations: builder.query<GetDistrictLocationsResponse, string>({
      query: (districtId) => ({
        url: "/locations/district-locations",
        params: {
          districtId,
        },
      }),
    }),

    /*
     * ==========================================
     * AREAS
     * ==========================================
     *
     * Areas are requested using the selected
     * parent location.
     *
     * For UPAZILA:
     *   parentLocationId = upazilaId
     *
     * For THANA:
     *   areas are not requested by the customer UI.
     */
    getAreas: builder.query<GetAreasResponse, string>({
      query: (parentLocationId) => ({
        url: "/locations/areas",
        params: {
          parentLocationId,
        },
      }),
    }),
  }),
});

export const { useGetAllDistrictsQuery, useGetDistrictLocationsQuery, useGetAreasQuery } =
  locationApi;
