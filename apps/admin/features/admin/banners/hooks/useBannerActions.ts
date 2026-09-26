'use client';

import { toast } from 'sonner';

import {
  useActivateBannerMutation,
  useDeactivateBannerMutation,
  useDeleteBannerMutation,
} from '../api/bannerApi';

export const useBannerActions = () => {
  const [activateBanner, activateState] =
    useActivateBannerMutation();

  const [deactivateBanner, deactivateState] =
    useDeactivateBannerMutation();

  const [deleteBanner, deleteState] =
    useDeleteBannerMutation();

  const activate = async (id: string) => {
    try {
      await activateBanner(id).unwrap();

      toast.success('Banner activated successfully');
    } catch (error) {
      console.error('Activate banner error:', error);

      toast.error('Failed to activate banner');
    }
  };

  const deactivate = async (id: string) => {
    try {
      await deactivateBanner(id).unwrap();

      toast.success('Banner deactivated successfully');
    } catch (error) {
      console.error('Deactivate banner error:', error);

      toast.error('Failed to deactivate banner');
    }
  };

  const remove = async (id: string) => {
    try {
      await deleteBanner(id).unwrap();

      toast.success('Banner deleted successfully');
    } catch (error) {
      console.error('Delete banner error:', error);

      toast.error('Failed to delete banner');
    }
  };

  return {
    activate,
    deactivate,
    remove,

    isActivating: activateState.isLoading,
    isDeactivating: deactivateState.isLoading,
    isDeleting: deleteState.isLoading,

    isActionLoading:
      activateState.isLoading ||
      deactivateState.isLoading ||
      deleteState.isLoading,
  };
};