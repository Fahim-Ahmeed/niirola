import { baseApi } from "./baseApi";

import type {
  GetAddressesResponse,
  GetAddressResponse,
  CreateAddressPayload,
  CreateAddressResponse,
  UpdateAddressPayload,
  UpdateAddressResponse,
  DeleteAddressResponse,
  SetDefaultAddressResponse,
} from "@/features/address/types/address.types";

export const addressApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*
     * ==========================================
     * GET ALL ADDRESSES
     * GET /addresses
     * ==========================================
     */

    getAddresses: builder.query<GetAddressesResponse, void>({
      query: () => "/addresses",
      providesTags: ["Address"],
    }),

    /*
     * ==========================================
     * GET SINGLE ADDRESS
     * GET /addresses/:id
     * ==========================================
     */

    getAddressById: builder.query<GetAddressResponse, string>({
      query: (addressId) => `/addresses/${addressId}`,
      providesTags: ["Address"],
    }),

    /*
     * ==========================================
     * CREATE ADDRESS
     * POST /addresses
     * ==========================================
     */

    createAddress: builder.mutation<CreateAddressResponse, CreateAddressPayload>({
      query: (body) => ({
        url: "/addresses",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Address"],
    }),

    /*
     * ==========================================
     * UPDATE ADDRESS
     * PATCH /addresses/:id
     * ==========================================
     */

    updateAddress: builder.mutation<
      UpdateAddressResponse,
      {
        addressId: string;
        data: UpdateAddressPayload;
      }
    >({
      query: ({ addressId, data }) => ({
        url: `/addresses/${addressId}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["Address"],
    }),

    /*
     * ==========================================
     * DELETE ADDRESS
     * DELETE /addresses/:id
     * ==========================================
     */

    deleteAddress: builder.mutation<DeleteAddressResponse, string>({
      query: (addressId) => ({
        url: `/addresses/${addressId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Address"],
    }),

    /*
     * ==========================================
     * SET DEFAULT ADDRESS
     * PATCH /addresses/:id/default
     * ==========================================
     */

    setDefaultAddress: builder.mutation<SetDefaultAddressResponse, string>({
      query: (addressId) => ({
        url: `/addresses/${addressId}/default`,
        method: "PATCH",
      }),
      invalidatesTags: ["Address"],
    }),
  }),
});

export const {
  useGetAddressesQuery,
  useGetAddressByIdQuery,
  useCreateAddressMutation,
  useUpdateAddressMutation,
  useDeleteAddressMutation,
  useSetDefaultAddressMutation,
} = addressApi;
