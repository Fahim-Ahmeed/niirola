'use client';

import { useCallback } from 'react';

import {
  useCreateShippingZoneMutation,
  useGetShippingZonesQuery,
  useUpdateShippingZoneMutation,
} from '../api/shippingZoneApi';

import type { CreateShippingZoneInput, UpdateShippingZoneInput } from '../types/shippingZone.types';

export const useShippingZones = () => {
  const { data, error, isLoading, isFetching, isError, refetch } = useGetShippingZonesQuery();

  const [createShippingZone, createState] = useCreateShippingZoneMutation();

  const [updateShippingZone, updateState] = useUpdateShippingZoneMutation();

  const handleCreateShippingZone = useCallback(
    async (input: CreateShippingZoneInput) => {
      return createShippingZone(input).unwrap();
    },
    [createShippingZone],
  );

  const handleUpdateShippingZone = useCallback(
    async (zoneId: string, input: UpdateShippingZoneInput) => {
      return updateShippingZone({
        zoneId,
        data: input,
      }).unwrap();
    },
    [updateShippingZone],
  );

  return {
    zones: data?.data ?? [],

    isLoading,
    isFetching,
    isError,
    error,
    refetch,

    createShippingZone: handleCreateShippingZone,
    isCreating: createState.isLoading,
    createError: createState.error,
    createSuccess: createState.isSuccess,

    updateShippingZone: handleUpdateShippingZone,
    isUpdating: updateState.isLoading,
    updateError: updateState.error,
    updateSuccess: updateState.isSuccess,
  };
};
