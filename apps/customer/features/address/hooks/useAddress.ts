"use client";

import {
  useCreateAddressMutation,
  useDeleteAddressMutation,
  useGetAddressesQuery,
  useSetDefaultAddressMutation,
  useUpdateAddressMutation,
} from "@/store/api/addressApi";

import type {
  Address,
  CreateAddressPayload,
  UpdateAddressPayload,
} from "@/features/address/types/address.types";

export function useAddresses() {
  const { data, isLoading, isFetching, error, refetch } = useGetAddressesQuery();

  const [createAddressMutation, createAddressState] = useCreateAddressMutation();

  const [updateAddressMutation, updateAddressState] = useUpdateAddressMutation();

  const [deleteAddressMutation, deleteAddressState] = useDeleteAddressMutation();

  const [setDefaultAddressMutation, setDefaultAddressState] = useSetDefaultAddressMutation();

  const addresses = data?.data ?? [];

  /*
   * ==========================================
   * CREATE ADDRESS
   * ==========================================
   */

  const createAddress = async (payload: CreateAddressPayload) => {
    return createAddressMutation(payload).unwrap();
  };

  /*
   * ==========================================
   * UPDATE ADDRESS
   * ==========================================
   */

  const updateAddress = async (addressId: string, data: UpdateAddressPayload) => {
    return updateAddressMutation({
      addressId,
      data,
    }).unwrap();
  };

  /*
   * ==========================================
   * DELETE ADDRESS
   * ==========================================
   */

  const deleteAddress = async (addressId: string) => {
    return deleteAddressMutation(addressId).unwrap();
  };

  /*
   * ==========================================
   * SET DEFAULT ADDRESS
   * ==========================================
   */

  const setDefaultAddress = async (addressId: string) => {
    return setDefaultAddressMutation(addressId).unwrap();
  };

  return {
    /*
     * Address data
     */
    addresses,

    /*
     * Query state
     */
    isLoading,
    isFetching,
    error,
    refetch,

    /*
     * Actions
     */
    createAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,

    /*
     * Mutation states
     */
    isCreating: createAddressState.isLoading,
    isUpdating: updateAddressState.isLoading,
    isDeleting: deleteAddressState.isLoading,
    isSettingDefault: setDefaultAddressState.isLoading,

    /*
     * Mutation errors
     */
    createAddressError: createAddressState.error,
    updateAddressError: updateAddressState.error,
    deleteAddressError: deleteAddressState.error,
    setDefaultAddressError: setDefaultAddressState.error,
  };
}
