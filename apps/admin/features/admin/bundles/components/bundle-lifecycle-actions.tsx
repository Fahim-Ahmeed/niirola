'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import {
  useDeleteBundleMutation,
  useDeactivateBundleMutation,
  usePublishBundleMutation,
  useReactivateBundleMutation,
} from '../api/bundle.api';
import type { BundleStatus } from '../types/bundle.types';

interface BundleLifecycleActionsProps {
  bundleId: string;
  status: BundleStatus;
}

type ApiError = {
  data?: {
    message?: string;
    error?: string;
    code?: string;
  };
};

const getMutationErrorMessage = (error: unknown, fallback: string) => {
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const apiError = error as ApiError;

    return apiError.data?.message || apiError.data?.error || fallback;
  }

  return fallback;
};

export default function BundleLifecycleActions({ bundleId, status }: BundleLifecycleActionsProps) {
  const router = useRouter();

  const [publishBundle, { isLoading: isPublishing }] = usePublishBundleMutation();

  const [deactivateBundle, { isLoading: isDeactivating }] = useDeactivateBundleMutation();

  const [reactivateBundle, { isLoading: isReactivating }] = useReactivateBundleMutation();

  const [deleteBundle, { isLoading: isDeleting }] = useDeleteBundleMutation();

  const isSubmitting = isPublishing || isDeactivating || isReactivating || isDeleting;

  const handlePublish = async () => {
    try {
      await publishBundle(bundleId).unwrap();

      toast.success('Bundle published successfully.');

      router.refresh();
    } catch (error) {
      toast.error(getMutationErrorMessage(error, 'Failed to publish bundle. Please try again.'));
    }
  };

  const handleDeactivate = async () => {
    try {
      await deactivateBundle(bundleId).unwrap();

      toast.success('Bundle deactivated successfully.');

      router.refresh();
    } catch (error) {
      toast.error(getMutationErrorMessage(error, 'Failed to deactivate bundle. Please try again.'));
    }
  };

  const handleReactivate = async () => {
    try {
      await reactivateBundle(bundleId).unwrap();

      toast.success('Bundle reactivated successfully.');

      router.refresh();
    } catch (error) {
      toast.error(getMutationErrorMessage(error, 'Failed to reactivate bundle. Please try again.'));
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm('Are you sure you want to delete this draft bundle?');

    if (!confirmed) {
      return;
    }

    try {
      await deleteBundle(bundleId).unwrap();

      toast.success('Bundle deleted successfully.');

      router.push('/bundles');
    } catch (error) {
      toast.error(getMutationErrorMessage(error, 'Failed to delete bundle. Please try again.'));
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      {status === 'draft' && (
        <>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handlePublish}
            className="rounded-xl bg-[#1F5C45] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPublishing ? 'Publishing...' : 'Publish'}
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleDelete}
            className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </>
      )}

      {status === 'active' && (
        <button
          type="button"
          disabled={isSubmitting}
          onClick={handleDeactivate}
          className="rounded-xl border border-[#DCE5DF] px-4 py-2 text-sm font-semibold text-[#43564B] transition hover:bg-[#F8FAF9] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isDeactivating ? 'Deactivating...' : 'Deactivate'}
        </button>
      )}

      {status === 'inactive' && (
        <button
          type="button"
          disabled={isSubmitting}
          onClick={handleReactivate}
          className="rounded-xl bg-[#1F5C45] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isReactivating ? 'Reactivating...' : 'Reactivate'}
        </button>
      )}
    </div>
  );
}
