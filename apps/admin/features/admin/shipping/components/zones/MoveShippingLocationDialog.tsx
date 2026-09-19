'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import type { ShippingZone } from '../../types/shippingZone.types';
import type { ShippingZoneLocationRule } from '../../types/shippingLocationRule.types';
import {
  useGetShippingZoneLocationRulesQuery,
  useMoveShippingZoneLocationRuleMutation,
} from '../../api/shippingLocationRuleApi';
interface MoveShippingLocationDialogProps {
  rule: ShippingZoneLocationRule;
  targetZone: ShippingZone;
  onClose: () => void;
  onSuccess?: () => void;
}
export default function MoveShippingLocationDialog({
  rule,
  targetZone,
  onClose,
  onSuccess,
}: MoveShippingLocationDialogProps) {
  const [moveRule, { isLoading }] = useMoveShippingZoneLocationRuleMutation();
  const [mutationError, setMutationError] = useState<string | null>(null);
  const { data: targetRulesData, isLoading: isCheckingTarget } =
    useGetShippingZoneLocationRulesQuery({ shippingZoneId: targetZone._id, includeInactive: true });
  const targetRules = targetRulesData?.data ?? [];
  const existingTargetRule = targetRules.find(
    (targetRule) =>
      targetRule.locationType === rule.locationType &&
      targetRule.location?._id === rule.location?._id,
  );
  const hasActiveTargetRule = existingTargetRule?.isActive === true;
  const hasInactiveTargetRule = existingTargetRule?.isActive === false;
  const derivedError = hasActiveTargetRule
    ? `${rule.location.name} is already active in ${targetZone.name}.`
    : hasInactiveTargetRule
      ? `${rule.location.name} has a previous assignment in ${targetZone.name}. It will be reactivated when you move it.`
      : null;
  const displayError = derivedError ?? mutationError;
  const handleMove = async () => {
    setMutationError(null);
    if (hasActiveTargetRule) {
      const message = `${rule.location.name} is already assigned to ${targetZone.name}.`;
      setMutationError(message);
      toast.error(message);
      return;
    }
    try {
      await moveRule({
        ruleId: rule._id,
        sourceShippingZoneId: rule.shippingZone._id,
        data: { targetShippingZoneId: targetZone._id },
      }).unwrap();
      toast.success(`${rule.location.name} moved to ${targetZone.name} successfully.`);
      onSuccess?.();
      onClose();
    } catch (err: unknown) {
      const message = getApiErrorMessage(err);
      setMutationError(message);
      toast.error(message);
    }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      {' '}
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        {' '}
        <div className="mb-5">
          {' '}
          <h2 className="text-lg font-semibold text-gray-900"> Move Shipping Location </h2>{' '}
          <p className="mt-1 text-sm text-gray-500">
            {' '}
            Change the active shipping zone for this location.{' '}
          </p>{' '}
        </div>{' '}
        <div className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
          {' '}
          <div>
            {' '}
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              {' '}
              Location{' '}
            </p>{' '}
            <p className="mt-1 font-medium text-gray-900"> {rule.location.name} </p>{' '}
          </div>{' '}
          <div>
            {' '}
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              {' '}
              Location Type{' '}
            </p>{' '}
            <p className="mt-1 text-sm text-gray-700"> {rule.locationType} </p>{' '}
          </div>{' '}
          <div>
            {' '}
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              {' '}
              Current Zone{' '}
            </p>{' '}
            <p className="mt-1 text-sm text-gray-700"> {rule.shippingZone.name} </p>{' '}
          </div>{' '}
          <div className="text-center text-gray-400">↓</div>{' '}
          <div>
            {' '}
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              {' '}
              Target Zone{' '}
            </p>{' '}
            <p className="mt-1 font-medium text-gray-900"> {targetZone.name} </p>{' '}
          </div>{' '}
        </div>{' '}
        {displayError && (
          <div
            className={`mt-4 rounded-lg border px-3 py-2 text-sm ${hasActiveTargetRule ? 'border-red-200 bg-red-50 text-red-700' : hasInactiveTargetRule ? 'border-blue-200 bg-blue-50 text-blue-800' : 'border-red-200 bg-red-50 text-red-700'}`}
          >
            {' '}
            {displayError}{' '}
          </div>
        )}{' '}
        <div className="mt-6 flex justify-end gap-3">
          {' '}
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {' '}
            Cancel{' '}
          </button>{' '}
          <button
            type="button"
            onClick={handleMove}
            disabled={isLoading || isCheckingTarget || hasActiveTargetRule}
            className="rounded-lg bg-[#1F5C45] px-4 py-2 text-sm font-medium text-white hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {' '}
            {isCheckingTarget
              ? 'Checking...'
              : isLoading
                ? 'Moving...'
                : hasInactiveTargetRule
                  ? 'Move & Reactivate'
                  : 'Confirm Move'}{' '}
          </button>{' '}
        </div>{' '}
      </div>{' '}
    </div>
  );
}
/* -------------------------------------------------------------------------- */ /* Error Helper */ /* -------------------------------------------------------------------------- */ function getApiErrorMessage(
  error: unknown,
): string {
  if (!error) {
    return 'Something went wrong. Please try again.';
  }
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const data = (error as { data?: { message?: string } }).data;
    if (data?.message) {
      return data.message;
    }
  }
  if (typeof error === 'object' && error !== null && 'error' in error) {
    const message = (error as { error?: string }).error;
    if (message) {
      return message;
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Failed to move this location. Please try again.';
}
