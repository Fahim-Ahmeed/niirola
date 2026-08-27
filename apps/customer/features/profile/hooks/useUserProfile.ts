"use client";

import {
  useGetMeQuery,
  useGetProfileOverviewQuery,
  useUpdateProfileMutation,
} from "@/store/api/userApi";

export function useUserProfile() {
  const {
    data: user,
    isLoading: isUserLoading,
    isFetching: isUserFetching,
    isError: isUserError,
    error: userError,
    refetch: refetchUser,
  } = useGetMeQuery();

  const {
    data: overview,
    isLoading: isOverviewLoading,
    isFetching: isOverviewFetching,
    isError: isOverviewError,
    error: overviewError,
    refetch: refetchOverview,
  } = useGetProfileOverviewQuery();

  const [
    updateProfile,
    { isLoading: isUpdatingProfile, isError: isUpdateProfileError, error: updateProfileError },
  ] = useUpdateProfileMutation();

  const isLoading = isUserLoading || isOverviewLoading;

  const isFetching = isUserFetching || isOverviewFetching;

  const isError = isUserError || isOverviewError;

  const refetch = async () => {
    await Promise.all([refetchUser(), refetchOverview()]);
  };

  return {
    // User
    user,

    // Profile overview
    overview,
    summary: overview?.summary ?? null,
    defaultAddress: overview?.defaultAddress ?? null,
    recentOrder: overview?.recentOrder ?? null,

    // Query states
    isLoading,
    isFetching,
    isError,

    userError,
    overviewError,

    // Profile update
    updateProfile,
    isUpdatingProfile,
    isUpdateProfileError,
    updateProfileError,

    // Refetch
    refetch,
  };
}
