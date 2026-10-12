
import {
  useCreateCourierProviderMutation,
  useDeleteCourierProviderMutation,
  useGetActiveCourierProvidersQuery,
  useGetCourierProviderByIdQuery,
  useGetCourierProviderCredentialsQuery,
  useGetCourierProvidersQuery,
  useToggleCourierProviderStatusMutation,
  useUpdateCourierProviderCredentialsMutation,
  useUpdateCourierProviderMutation,
} from '../api/courierProviderApi';

import type { CourierProviderCredentialsStatus } from '../types/courierProvider.types';

export const useCourierProviders = () => {
  const providersQuery = useGetCourierProvidersQuery();

  const activeProvidersQuery = useGetActiveCourierProvidersQuery();

  const [createCourierProvider, createState] = useCreateCourierProviderMutation();

  const [updateCourierProvider, updateState] = useUpdateCourierProviderMutation();

  const [updateCourierProviderCredentials, updateCredentialsState] =
    useUpdateCourierProviderCredentialsMutation();

  const [toggleCourierProviderStatus, toggleStatusState] =
    useToggleCourierProviderStatusMutation();

  const [deleteCourierProvider, deleteState] = useDeleteCourierProviderMutation();

  return {
    providers: providersQuery.data?.data ?? [],
    activeProviders: activeProvidersQuery.data?.data ?? [],

    isLoading: providersQuery.isLoading,
    isFetching: providersQuery.isFetching,

    isActiveProvidersLoading: activeProvidersQuery.isLoading,
    isActiveProvidersFetching: activeProvidersQuery.isFetching,

    error: providersQuery.error,
    activeProvidersError: activeProvidersQuery.error,

    refetch: providersQuery.refetch,
    refetchActiveProviders: activeProvidersQuery.refetch,

    createCourierProvider,
    isCreating: createState.isLoading,
    createError: createState.error,

    updateCourierProvider,
    isUpdating: updateState.isLoading,
    updateError: updateState.error,

    updateCourierProviderCredentials,
    isUpdatingCredentials: updateCredentialsState.isLoading,
    updateCredentialsError: updateCredentialsState.error,

    toggleCourierProviderStatus,
    isTogglingStatus: toggleStatusState.isLoading,
    toggleStatusError: toggleStatusState.error,

    deleteCourierProvider,
    isDeleting: deleteState.isLoading,
    deleteError: deleteState.error,
  };
};

export const useCourierProvider = (providerId?: string) => {
  const providerQuery = useGetCourierProviderByIdQuery(providerId!, {
    skip: !providerId,
  });

  return {
    provider: providerQuery.data?.data,
    isLoading: providerQuery.isLoading,
    isFetching: providerQuery.isFetching,
    error: providerQuery.error,
    refetch: providerQuery.refetch,
  };
};

export const useCourierProviderCredentials = (providerId?: string) => {
  const credentialsQuery = useGetCourierProviderCredentialsQuery(providerId!, {
    skip: !providerId,
  });

  const provider = credentialsQuery.data?.data;
  const apiConfig = provider?.apiConfig;

  const credentials: CourierProviderCredentialsStatus | undefined = provider
    ? {
      baseUrl: apiConfig?.baseUrl,
      environment: apiConfig?.environment,

      hasApiKey: Boolean(apiConfig?.apiKey),
      hasApiSecret: Boolean(apiConfig?.apiSecret),
      hasUsername: Boolean(apiConfig?.username),
      hasPassword: Boolean(apiConfig?.password),
      hasClientId: Boolean(apiConfig?.clientId),
      hasClientSecret: Boolean(apiConfig?.clientSecret),
      hasAccessToken: Boolean(apiConfig?.accessToken),
      hasStoreId: Boolean(apiConfig?.storeId),
    }
    : undefined;

  return {
    credentials,
    isLoading: credentialsQuery.isLoading,
    isFetching: credentialsQuery.isFetching,
    error: credentialsQuery.error,
    refetch: credentialsQuery.refetch,
  };
};
