'use client';

import {
  useCreateShippingPolicyMutation,
  useGetShippingPoliciesQuery,
  useGetShippingPolicyQuery,
  useUpdateShippingPolicyMutation,
  useUpdateShippingPolicyStatusMutation,
} from '../api/shippingPolicyApi';

export const useShippingPolicy = () => {
  /* ------------------------------------------------------------------------ */
  /*                         Admin Policy Collection                          */
  /* ------------------------------------------------------------------------ */

  const { data, isLoading, isFetching, isError, error, refetch } = useGetShippingPoliciesQuery();

  /* ------------------------------------------------------------------------ */
  /*                              Create Policy                               */
  /* ------------------------------------------------------------------------ */

  const [
    createShippingPolicy,
    { isLoading: isCreating, isError: isCreateError, error: createError },
  ] = useCreateShippingPolicyMutation();

  /* ------------------------------------------------------------------------ */
  /*                               Update Policy                              */
  /* ------------------------------------------------------------------------ */

  const [
    updateShippingPolicy,
    { isLoading: isUpdating, isError: isUpdateError, error: updateError },
  ] = useUpdateShippingPolicyMutation();

  /* ------------------------------------------------------------------------ */
  /*                            Update Policy Status                          */
  /* ------------------------------------------------------------------------ */

  const [
    updateShippingPolicyStatus,
    { isLoading: isUpdatingStatus, isError: isStatusUpdateError, error: statusUpdateError },
  ] = useUpdateShippingPolicyStatusMutation();

  return {
    /* ---------------------------------------------------------------------- */
    /*                              List State                                */
    /* ---------------------------------------------------------------------- */

    policies: data?.data ?? [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,

    /* ---------------------------------------------------------------------- */
    /*                             Create State                               */
    /* ---------------------------------------------------------------------- */

    createShippingPolicy,
    isCreating,
    isCreateError,
    createError,

    /* ---------------------------------------------------------------------- */
    /*                             Update State                               */
    /* ---------------------------------------------------------------------- */

    updateShippingPolicy,
    isUpdating,
    isUpdateError,
    updateError,

    /* ---------------------------------------------------------------------- */
    /*                           Status State                                 */
    /* ---------------------------------------------------------------------- */

    updateShippingPolicyStatus,
    isUpdatingStatus,
    isStatusUpdateError,
    statusUpdateError,
  };
};

/* -------------------------------------------------------------------------- */
/*                     Customer Active Policy Hook                            */
/* -------------------------------------------------------------------------- */
/*
 * Keep this separate from the admin policy collection.
 *
 * Customer checkout only needs the currently active policy.
 */

export const useActiveShippingPolicy = () => {
  const { data, isLoading, isFetching, isError, error, refetch } = useGetShippingPolicyQuery();

  return {
    policy: data?.data ?? null,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  };
};
