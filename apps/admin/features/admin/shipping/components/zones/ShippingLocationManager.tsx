'use client';

import { useEffect, useState } from 'react';

import { ArrowRight, MapPin, Plus, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';

import type { ShippingZone } from '../../types/shippingZone.types';
import type { ShippingZoneLocationRule } from '../../types/shippingLocationRule.types';

import {
  useDeleteShippingZoneLocationRuleMutation,
  useGetShippingZoneLocationRulesQuery,
  useToggleShippingZoneLocationRuleMutation,
} from '../../api/shippingLocationRuleApi';

import AddShippingLocationDialog from './AddShippingLocationDialog';
import MoveShippingLocationDialog from './MoveShippingLocationDialog';

interface ShippingLocationManagerProps {
  zone: ShippingZone;
  zones: ShippingZone[];
  onClose?: () => void;
}

export default function ShippingLocationManager({
  zone,
  zones,
  onClose,
}: ShippingLocationManagerProps) {
  const [showAddDialog, setShowAddDialog] = useState(false);

  const [movingRule, setMovingRule] = useState<ShippingZoneLocationRule | null>(null);

  const [moveTargetZone, setMoveTargetZone] = useState<ShippingZone | null>(null);

  const { data, isLoading, isFetching, error } = useGetShippingZoneLocationRulesQuery({
    shippingZoneId: zone._id,
    includeInactive: false,
  });

  const [toggleRule] = useToggleShippingZoneLocationRuleMutation();

  const [deleteRule] = useDeleteShippingZoneLocationRuleMutation();

  const rules = data?.data ?? [];

  const availableMoveTargets = zones.filter((item) => item._id !== zone._id && item.isActive);

  /*
   * ----------------------------------------------------------
   * ESCAPE KEY
   * ----------------------------------------------------------
   */

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !showAddDialog && !movingRule) {
        onClose?.();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, showAddDialog, movingRule]);

  /*
   * ----------------------------------------------------------
   * BODY SCROLL LOCK
   * ----------------------------------------------------------
   */

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  /*
   * ----------------------------------------------------------
   * TOGGLE RULE
   * ----------------------------------------------------------
   */

  const handleToggle = async (rule: ShippingZoneLocationRule) => {
    const nextIsActive = !rule.isActive;

    try {
      await toggleRule({
        ruleId: rule._id,
        data: {
          isActive: nextIsActive,
        },
        shippingZoneId: zone._id,
      }).unwrap();

      toast.success(
        nextIsActive
          ? 'Shipping location rule activated successfully.'
          : 'Shipping location rule deactivated successfully.',
      );
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  /*
   * ----------------------------------------------------------
   * DELETE / DEACTIVATE RULE
   * ----------------------------------------------------------
   */

  const handleDelete = async (rule: ShippingZoneLocationRule) => {
    const confirmed = window.confirm(`Remove ${rule.location.name} from ${zone.name}?`);

    if (!confirmed) {
      return;
    }

    try {
      await deleteRule({
        ruleId: rule._id,
        shippingZoneId: zone._id,
      }).unwrap();

      toast.success('Shipping location removed successfully.');
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  /*
   * ----------------------------------------------------------
   * MOVE
   * ----------------------------------------------------------
   */

  const handleMoveClick = (rule: ShippingZoneLocationRule, targetZone: ShippingZone) => {
    setMovingRule(rule);
    setMoveTargetZone(targetZone);
  };

  const handleMoveClose = () => {
    setMovingRule(null);
    setMoveTargetZone(null);
  };

  /*
   * ----------------------------------------------------------
   * RENDER
   * ----------------------------------------------------------
   */

  return (
    <>
      {/* ======================================================
          MANAGE LOCATIONS MODAL
          ====================================================== */}

      <div
        className="fixed inset-0 z-50 overflow-y-auto bg-black/40 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="manage-shipping-locations-title"
      >
        <div className="flex min-h-full items-center justify-center">
          <div className="w-full max-w-3xl overflow-hidden rounded-xl bg-white shadow-2xl">
            {/* ==================================================
                HEADER
                ================================================== */}

            <div className="flex items-start justify-between border-b border-gray-200 px-6 py-5">
              <div className="min-w-0 pr-4">
                <h2
                  id="manage-shipping-locations-title"
                  className="text-lg font-semibold text-gray-900"
                >
                  Manage Locations
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {zone.name} — locations assigned to this shipping zone.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                aria-label="Close manage locations"
                className="shrink-0 rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            {/* ==================================================
                CONTENT
                ================================================== */}

            <div className="max-h-[70vh] overflow-y-auto p-6">
              {/* Add Location */}

              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">Shipping Locations</h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Add or manage districts, upazilas, and thanas assigned to this zone.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddDialog(true)}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#164536]"
                >
                  <Plus size={16} />
                  Add Location
                </button>
              </div>

              {/* Loading */}

              {isLoading || isFetching ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((item) => (
                    <div key={item} className="animate-pulse rounded-lg border border-gray-200 p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-gray-200" />

                          <div>
                            <div className="h-4 w-32 rounded bg-gray-200" />

                            <div className="mt-2 h-3 w-20 rounded bg-gray-100" />
                          </div>
                        </div>

                        <div className="h-9 w-24 rounded-lg bg-gray-200" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : error ? (
                /* Error */

                <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                  <p className="text-sm font-medium text-red-700">
                    Failed to load shipping locations.
                  </p>

                  <p className="mt-1 text-xs text-red-600">
                    Please close this dialog and try again.
                  </p>
                </div>
              ) : rules.length === 0 ? (
                /* Empty */

                <div className="rounded-xl border border-dashed border-gray-300 px-6 py-12 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F1EC] text-[#1F5C45]">
                    <MapPin size={24} />
                  </div>

                  <p className="mt-4 text-sm font-semibold text-gray-800">No locations assigned</p>

                  <p className="mx-auto mt-1 max-w-sm text-sm text-gray-500">
                    Add a district, upazila, or thana to define the coverage of this shipping zone.
                  </p>

                  <button
                    type="button"
                    onClick={() => setShowAddDialog(true)}
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#164536]"
                  >
                    <Plus size={16} />
                    Add Location
                  </button>
                </div>
              ) : (
                /* Location List */

                <div className="space-y-3">
                  {rules.map((rule) => (
                    <div
                      key={rule._id}
                      className="rounded-xl border border-gray-200 bg-white p-4 transition hover:border-gray-300"
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        {/* Location Info */}

                        <div className="flex min-w-0 items-start gap-3">
                          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8F1EC] text-[#1F5C45]">
                            <MapPin size={18} />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate font-medium text-gray-900">
                              {rule.location.name}
                            </p>

                            <div className="mt-1 flex items-center gap-2">
                              <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-gray-600">
                                {rule.locationType}
                              </span>

                              {rule.isActive && (
                                <span className="rounded-md bg-green-50 px-2 py-0.5 text-[11px] font-medium text-green-700">
                                  Active
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Actions */}

                        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                          {availableMoveTargets.map((targetZone) => (
                            <button
                              key={targetZone._id}
                              type="button"
                              onClick={() => handleMoveClick(rule, targetZone)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
                            >
                              <ArrowRight size={14} />
                              Move to {targetZone.name}
                            </button>
                          ))}

                          <button
                            type="button"
                            onClick={() => handleToggle(rule)}
                            className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
                          >
                            {rule.isActive ? 'Deactivate' : 'Activate'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(rule)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                          >
                            <Trash2 size={14} />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ==================================================
                FOOTER
                ================================================== */}

            <div className="flex justify-end border-t border-gray-200 bg-gray-50 px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================
          ADD LOCATION DIALOG
          ====================================================== */}

      {showAddDialog && (
        <AddShippingLocationDialog
          zone={zone}
          zones={zones}
          onClose={() => setShowAddDialog(false)}
        />
      )}

      {/* ======================================================
          MOVE LOCATION DIALOG
          ====================================================== */}

      {movingRule && moveTargetZone && (
        <MoveShippingLocationDialog
          rule={movingRule}
          targetZone={moveTargetZone}
          onClose={handleMoveClose}
        />
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*                              Error Helper                                  */
/* -------------------------------------------------------------------------- */

function getApiErrorMessage(error: unknown): string {
  if (!error) {
    return 'Something went wrong. Please try again.';
  }

  if (typeof error === 'object' && error !== null && 'data' in error) {
    const data = (
      error as {
        data?: {
          message?: string;
        };
      }
    ).data;

    if (data?.message) {
      return data.message;
    }
  }

  if (typeof error === 'object' && error !== null && 'error' in error) {
    const message = (
      error as {
        error?: string;
      }
    ).error;

    if (message) {
      return message;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Something went wrong. Please try again.';
}
