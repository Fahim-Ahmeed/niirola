'use client';

import { useMemo, useState } from 'react';
import { Loader2, Plus, RefreshCw, Settings2 } from 'lucide-react';
import { toast } from 'sonner';

import { useShippingPolicy } from '../../hooks/useShippingPolicy';

import type {
  CreateShippingPolicyInput,
  ShippingPolicy,
  UpdateShippingPolicyInput,
} from '../../types/shippingPolicy.types';

import { ShippingPolicyCard } from './ShippingPolicyCard';
import { ShippingPolicyFormDialog } from './ShippingPolicyFormDialog';

interface ApiErrorShape {
  data?: {
    message?: string;
  };
  error?: string;
}

const getApiErrorMessage = (error: unknown, fallback: string) => {
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const apiError = error as ApiErrorShape;

    if (apiError.data?.message) {
      return apiError.data.message;
    }
  }

  if (typeof error === 'object' && error !== null && 'error' in error) {
    const apiError = error as ApiErrorShape;

    if (apiError.error) {
      return apiError.error;
    }
  }

  return fallback;
};

export const ShippingPolicyManager = () => {
  const {
    policies,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,

    createShippingPolicy,
    isCreating,

    updateShippingPolicy,
    isUpdating,

    updateShippingPolicyStatus,
    isUpdatingStatus,
  } = useShippingPolicy();

  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create');

  const [editingPolicy, setEditingPolicy] = useState<ShippingPolicy | null>(null);

  const [activatingPolicyId, setActivatingPolicyId] = useState<string | null>(null);

  const isSubmitting = isCreating || isUpdating;

  const activePolicy = useMemo(
    () => policies.find((policy) => policy.isActive) ?? null,
    [policies],
  );

  /* ------------------------------------------------------------------------ */
  /*                              Dialog                                      */
  /* ------------------------------------------------------------------------ */

  const openCreateDialog = () => {
    setDialogMode('create');
    setEditingPolicy(null);
    setIsDialogOpen(true);
  };

  const openEditDialog = (policy: ShippingPolicy) => {
    setDialogMode('edit');
    setEditingPolicy(policy);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    if (isSubmitting) {
      return;
    }

    setIsDialogOpen(false);
    setEditingPolicy(null);
  };

  /* ------------------------------------------------------------------------ */
  /*                              Create                                      */
  /* ------------------------------------------------------------------------ */

  const handleCreate = async (data: CreateShippingPolicyInput) => {
    try {
      await createShippingPolicy(data).unwrap();

      toast.success('Shipping policy created successfully.');

      setIsDialogOpen(false);
      setEditingPolicy(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to create shipping policy.'));

      throw error;
    }
  };

  /* ------------------------------------------------------------------------ */
  /*                               Update                                     */
  /* ------------------------------------------------------------------------ */

  const handleUpdate = async (policyId: string, data: UpdateShippingPolicyInput) => {
    try {
      await updateShippingPolicy({
        policyId,
        data,
      }).unwrap();

      toast.success('Shipping policy updated successfully.');

      setIsDialogOpen(false);
      setEditingPolicy(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to update shipping policy.'));

      throw error;
    }
  };

  /* ------------------------------------------------------------------------ */
  /*                              Activate                                    */
  /* ------------------------------------------------------------------------ */

  const handleActivate = async (policy: ShippingPolicy) => {
    if (policy.isActive) {
      return;
    }

    setActivatingPolicyId(policy._id);

    try {
      await updateShippingPolicyStatus({
        policyId: policy._id,
        data: {
          isActive: true,
        },
      }).unwrap();

      toast.success(`"${policy.name}" is now the active shipping policy.`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to activate shipping policy.'));
    } finally {
      setActivatingPolicyId(null);
    }
  };

  /* ------------------------------------------------------------------------ */
  /*                               Loading                                    */
  /* ------------------------------------------------------------------------ */

  if (isLoading) {
    return (
      <div className="flex min-h-[280px] items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Loader2 size={18} className="animate-spin" />
          Loading shipping policies...
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /*                                Error                                     */
  /* ------------------------------------------------------------------------ */

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-red-700">Failed to load shipping policies</h3>

            <p className="mt-1 text-xs text-red-600">
              {getApiErrorMessage(error, 'Something went wrong while loading shipping policies.')}
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-sm font-medium text-red-700 transition hover:bg-red-100"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        {/* ---------------------------------------------------------------- */}
        {/* Page Header                                                      */}
        {/* ---------------------------------------------------------------- */}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Settings2 size={20} className="text-[#1F5C45]" />

              <h2 className="text-lg font-semibold text-[#164536]">Shipping Policies</h2>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Manage free delivery and COD advance policies.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateDialog}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#1F5C45] px-4 text-sm font-medium text-white transition hover:bg-[#164536]"
          >
            <Plus size={17} />
            Add Policy
          </button>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* Active Policy Summary                                            */}
        {/* ---------------------------------------------------------------- */}

        {activePolicy && (
          <div className="rounded-2xl border border-[#1F5C45]/15 bg-[#E8F1EC]/60 px-5 py-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-[#1F5C45]">
                  Currently Active
                </p>

                <p className="mt-1 text-sm font-semibold text-[#164536]">{activePolicy.name}</p>
              </div>

              <span className="inline-flex w-fit items-center rounded-full bg-white px-3 py-1 text-xs font-medium text-[#1F5C45]">
                Used by customer checkout
              </span>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* Background Refresh Indicator                                     */}
        {/* ---------------------------------------------------------------- */}

        {isFetching && !isLoading && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Loader2 size={14} className="animate-spin" />
            Refreshing policies...
          </div>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* Empty State                                                      */}
        {/* ---------------------------------------------------------------- */}

        {policies.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <Settings2 size={28} className="mx-auto text-slate-300" />

            <h3 className="mt-3 text-sm font-semibold text-slate-700">
              No shipping policies found
            </h3>

            <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-slate-500">
              Create your first shipping policy to configure free delivery and COD advance rules.
            </p>

            <button
              type="button"
              onClick={openCreateDialog}
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[#1F5C45] px-4 text-sm font-medium text-white transition hover:bg-[#164536]"
            >
              <Plus size={16} />
              Add Policy
            </button>
          </div>
        ) : (
          /* ---------------------------------------------------------------- */
          /* Policy List                                                      */
          /* ---------------------------------------------------------------- */

          <div className="space-y-4">
            {policies.map((policy) => (
              <ShippingPolicyCard
                key={policy._id}
                policy={policy}
                onEdit={openEditDialog}
                onActivate={handleActivate}
                isActivating={activatingPolicyId === policy._id || isUpdatingStatus}
              />
            ))}
          </div>
        )}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Add / Edit Dialog                                                  */}
      {/* ------------------------------------------------------------------ */}

      {isDialogOpen && (
        <ShippingPolicyFormDialog
          key={`${dialogMode}-${editingPolicy?._id ?? 'new'}`}
          open={isDialogOpen}
          mode={dialogMode}
          policy={editingPolicy}
          isSubmitting={isSubmitting}
          onClose={closeDialog}
          onCreate={handleCreate}
          onUpdate={handleUpdate}
        />
      )}
    </>
  );
};
