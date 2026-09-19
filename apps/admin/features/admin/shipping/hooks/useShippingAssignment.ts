import {
  useGetShippingAssignmentSettingsQuery,
  useUpdateShippingAssignmentSettingsMutation,
} from '../api/shippingAssignmentApi';

export const useShippingAssignment = () => {
  const settingsQuery = useGetShippingAssignmentSettingsQuery();

  const [updateSettings, updateState] = useUpdateShippingAssignmentSettingsMutation();

  return {
    settings: settingsQuery.data?.data ?? null,

    isLoading: settingsQuery.isLoading,
    isFetching: settingsQuery.isFetching,
    isError: settingsQuery.isError,
    error: settingsQuery.error,

    updateSettings,

    isUpdating: updateState.isLoading,
    updateError: updateState.error,
  };
};
