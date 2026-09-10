'use client';

import { useCallback } from 'react';
import { toast } from 'sonner';

import {
  useActivateCustomerMutation,
  useDeactivateCustomerMutation,
  useGetCustomerByIdQuery,
  useGetCustomersQuery,
} from '../api/customerApi';

import type { GetCustomersParams } from '../types/customer.types';

export const useCustomers = (params?: GetCustomersParams) => {
  const customersQuery = useGetCustomersQuery(params);

  const [activateCustomerMutation, activateState] = useActivateCustomerMutation();

  const [deactivateCustomerMutation, deactivateState] = useDeactivateCustomerMutation();

  const activate = useCallback(
    async (customerId: string) => {
      try {
        await activateCustomerMutation(customerId).unwrap();

        toast.success('Customer activated successfully');
      } catch (error) {
        console.error('ACTIVATE CUSTOMER ERROR:', error);

        toast.error('Failed to activate customer');
      }
    },
    [activateCustomerMutation],
  );

  const deactivate = useCallback(
    async (customerId: string) => {
      try {
        await deactivateCustomerMutation(customerId).unwrap();

        toast.success('Customer deactivated successfully');
      } catch (error) {
        console.error('DEACTIVATE CUSTOMER ERROR:', error);

        toast.error('Failed to deactivate customer');
      }
    },
    [deactivateCustomerMutation],
  );

  return {
    // Customers
    customers: customersQuery.data?.items ?? [],
    pagination: customersQuery.data?.pagination,

    // Query state
    isLoading: customersQuery.isLoading,
    isFetching: customersQuery.isFetching,
    isError: customersQuery.isError,
    error: customersQuery.error,

    // Actions
    activate,
    deactivate,

    // Mutation state
    isActivating: activateState.isLoading,
    isDeactivating: deactivateState.isLoading,

    // Refetch
    refetch: customersQuery.refetch,
  };
};

export const useCustomerDetails = (customerId: string) => {
  const query = useGetCustomerByIdQuery(customerId, {
    skip: !customerId,
  });

  return {
    customer: query.data?.customer ?? null,
    statistics: query.data?.statistics ?? null,
    addresses: query.data?.addresses ?? [],
    orders: query.data?.orders ?? [],

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
  };
};
