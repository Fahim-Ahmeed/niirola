'use client';

import {
  useActivateBrandMutation,
  useDeactivateBrandMutation,
  useGetAdminBrandByIdQuery,
  useUpdateBrandMutation,
} from '../api/brandApi';

import type { UpdateBrandPayload } from '../types/brand.types';

export function useBrand(id?: string) {
  const hasValidId = Boolean(id);

  const {
    data: brand,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetAdminBrandByIdQuery(id as string, {
    skip: !hasValidId,
  });

  const [updateBrand, updateState] = useUpdateBrandMutation();

  const [activateBrand, activateState] = useActivateBrandMutation();

  const [deactivateBrand, deactivateState] = useDeactivateBrandMutation();

  const handleUpdate = async (data: UpdateBrandPayload) => {
    if (!id) {
      throw new Error('Brand ID is required');
    }

    return updateBrand({
      id,
      data,
    }).unwrap();
  };

  const handleActivate = async () => {
    if (!id) {
      throw new Error('Brand ID is required');
    }

    return activateBrand(id).unwrap();
  };

  const handleDeactivate = async () => {
    if (!id) {
      throw new Error('Brand ID is required');
    }

    return deactivateBrand(id).unwrap();
  };

  return {
    brand,

    isLoading,
    isFetching,
    isError,
    error,
    refetch,

    isUpdating: updateState.isLoading,
    updateError: updateState.error,

    isActivating: activateState.isLoading,
    activateError: activateState.error,

    isDeactivating: deactivateState.isLoading,
    deactivateError: deactivateState.error,

    isMutating: updateState.isLoading || activateState.isLoading || deactivateState.isLoading,

    updateBrand: handleUpdate,
    activateBrand: handleActivate,
    deactivateBrand: handleDeactivate,
  };
}
