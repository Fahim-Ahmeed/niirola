'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

import {
  useCourierProviders,
  useCourierProviderCredentials,
} from '../../hooks/useCourierProviders';

import type {
  CourierProvider,
  CreateCourierProviderPayload,
  UpdateCourierProviderPayload,
  UpdateCourierProviderCredentialsPayload,
} from '../../types/courierProvider.types';

import CourierProviderCard from './CourierProviderCard';
import CourierProviderFormDialog from './CourierProviderFormDialog';
import CourierProviderCredentialsDialog from './CourierProviderCredentialsDialog';

export default function CourierProviderManager() {
  const {
    providers,
    isLoading,
    isFetching,

    createCourierProvider,
    isCreating,

    updateCourierProvider,
    isUpdating,

    updateCourierProviderCredentials,
    isUpdatingCredentials,

    toggleCourierProviderStatus,
    isTogglingStatus,
  } = useCourierProviders();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<CourierProvider | null>(null);

  const [credentialsProvider, setCredentialsProvider] = useState<CourierProvider | null>(null);

  const {
    credentials,
    isLoading: isCredentialsLoading,
    isFetching: isCredentialsFetching,
  } = useCourierProviderCredentials(credentialsProvider?._id);

  const isSubmitting = isCreating || isUpdating;

  const handleAddProvider = () => {
    setEditingProvider(null);
    setIsFormOpen(true);
  };

  const handleEditProvider = (provider: CourierProvider) => {
    setEditingProvider(provider);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    if (isSubmitting) return;

    setIsFormOpen(false);
    setEditingProvider(null);
  };

  const handleSubmit = async (
    data: CreateCourierProviderPayload | UpdateCourierProviderPayload,
  ) => {
    try {
      if (editingProvider) {
        await updateCourierProvider({
          providerId: editingProvider._id,
          data: data as UpdateCourierProviderPayload,
        }).unwrap();

        toast.success('Courier provider updated successfully.');
      } else {
        await createCourierProvider(data as CreateCourierProviderPayload).unwrap();

        toast.success('Courier provider created successfully.');
      }

      setIsFormOpen(false);
      setEditingProvider(null);
    } catch (error) {
      console.error('[CourierProviderManager] Failed to save courier provider', error);

      toast.error(
        editingProvider
          ? 'Failed to update courier provider.'
          : 'Failed to create courier provider.',
      );
    }
  };

  const handleConfigureCredentials = (provider: CourierProvider) => {
    setCredentialsProvider(provider);
  };

  const handleCloseCredentials = () => {
    if (isUpdatingCredentials) return;

    setCredentialsProvider(null);
  };

  const handleSubmitCredentials = async (data: UpdateCourierProviderCredentialsPayload) => {
    if (!credentialsProvider) return;

    try {
      await updateCourierProviderCredentials({
        providerId: credentialsProvider._id,
        data,
      }).unwrap();

      toast.success(`${credentialsProvider.name} credentials saved successfully.`);

      setCredentialsProvider(null);
    } catch (error) {
      console.error('[CourierProviderManager] Failed to save courier credentials', error);

      toast.error('Failed to save courier credentials. Please verify the fields and try again.');
    }
  };

  const handleToggleStatus = async (provider: CourierProvider) => {
    const nextStatus = !provider.isActive;

    try {
      await toggleCourierProviderStatus({
        providerId: provider._id,
        data: { isActive: nextStatus },
      }).unwrap();

      toast.success(
        nextStatus
          ? `${provider.name} activated successfully.`
          : `${provider.name} deactivated successfully.`,
      );
    } catch (error) {
      console.error('[CourierProviderManager] Failed to toggle courier provider status', error);

      toast.error(
        nextStatus
          ? 'Failed to activate courier provider.'
          : 'Failed to deactivate courier provider.',
      );
    }
  };

  if (isLoading) {
    return (
      <section className="space-y-6">
        <CourierProviderHeader onAdd={handleAddProvider} />

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <CourierProviderSkeleton key={index} />
          ))}
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="space-y-6">
        <CourierProviderHeader onAdd={handleAddProvider} />

        {providers.length === 0 ? (
          <EmptyCourierProviders onAdd={handleAddProvider} />
        ) : (
          <div className="relative">
            {isFetching && (
              <div className="absolute right-0 top-0 z-10 rounded-md bg-white px-3 py-1 text-xs text-gray-500 shadow-sm">
                Updating...
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {providers.map((provider) => (
                <CourierProviderCard
                  key={provider._id}
                  provider={provider}
                  onEdit={handleEditProvider}
                  onConfigureCredentials={handleConfigureCredentials}
                  onToggleStatus={handleToggleStatus}
                />
              ))}
            </div>
          </div>
        )}
      </section>

      <CourierProviderFormDialog
        key={editingProvider?._id ?? 'new'}
        open={isFormOpen}
        provider={editingProvider}
        isSubmitting={isSubmitting}
        onClose={handleCloseForm}
        onSubmit={handleSubmit}
      />

      {credentialsProvider && (
        <CourierProviderCredentialsDialog
          key={credentialsProvider._id}
          open
          provider={credentialsProvider}
          credentials={credentials}
          isLoading={isCredentialsLoading || isCredentialsFetching}
          isSubmitting={isUpdatingCredentials}
          onClose={handleCloseCredentials}
          onSubmit={handleSubmitCredentials}
        />
      )}

      {isTogglingStatus && (
        <div className="pointer-events-none fixed bottom-5 right-5 z-40 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg">
          Updating courier status...
        </div>
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Header                                                                     */
/* -------------------------------------------------------------------------- */

interface CourierProviderHeaderProps {
  onAdd: () => void;
}

function CourierProviderHeader({ onAdd }: CourierProviderHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Courier Providers</h2>

        <p className="mt-1 text-sm text-gray-500">
          Manage courier services used for manual and automatic shipment assignment.
        </p>
      </div>

      <button
        type="button"
        onClick={onAdd}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#164536]"
      >
        <Plus className="h-4 w-4" />
        Add Courier
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Empty State                                                                */
/* -------------------------------------------------------------------------- */

interface EmptyCourierProvidersProps {
  onAdd: () => void;
}

function EmptyCourierProviders({ onAdd }: EmptyCourierProvidersProps) {
  return (
    <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
      <div className="mx-auto max-w-md">
        <h3 className="text-base font-semibold text-gray-900">No courier providers configured</h3>

        <p className="mt-2 text-sm text-gray-500">
          Add a courier provider such as Pathao or Steadfast to enable shipment assignment.
        </p>

        <button
          type="button"
          onClick={onAdd}
          className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#164536]"
        >
          <Plus className="h-4 w-4" />
          Add Courier Provider
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Loading Skeleton                                                           */
/* -------------------------------------------------------------------------- */

function CourierProviderSkeleton() {
  return (
    <div className="animate-pulse rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="h-3 w-24 rounded bg-gray-200" />
          <div className="h-5 w-36 rounded bg-gray-200" />
        </div>

        <div className="h-6 w-16 rounded-full bg-gray-200" />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="h-12 rounded-lg bg-gray-100" />
        <div className="h-12 rounded-lg bg-gray-100" />
        <div className="h-12 rounded-lg bg-gray-100" />
        <div className="h-12 rounded-lg bg-gray-100" />
      </div>

      <div className="mt-5 h-16 rounded-lg bg-gray-100" />

      <div className="mt-5 flex gap-2">
        <div className="h-9 w-24 rounded-lg bg-gray-200" />
        <div className="h-9 w-20 rounded-lg bg-gray-200" />
      </div>
    </div>
  );
}
