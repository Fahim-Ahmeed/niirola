'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import type { ShippingZone } from '../../types/shippingZone.types';
import { useGetAllDistrictsQuery, useGetDistrictLocationsQuery } from '../../api/adminLocationApi';
import {
  useCreateShippingZoneLocationRuleMutation,
  useGetShippingZoneLocationRulesQuery,
} from '../../api/shippingLocationRuleApi';

import MoveShippingLocationDialog from './MoveShippingLocationDialog';

interface AddShippingLocationDialogProps {
  zone: ShippingZone;
  zones: ShippingZone[];
  onClose: () => void;
}

type LocationType = 'DISTRICT' | 'UPAZILA' | 'THANA';

export default function AddShippingLocationDialog({
  zone,
  zones,
  onClose,
}: AddShippingLocationDialogProps) {
  const [locationType, setLocationType] = useState<LocationType>('UPAZILA');
  const [districtId, setDistrictId] = useState('');
  const [locationId, setLocationId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [movingRuleId, setMovingRuleId] = useState<string | null>(null);

  const { data: districtsData, isLoading: isLoadingDistricts } = useGetAllDistrictsQuery();

  const { data: districtLocationsData, isLoading: isLoadingLocations } =
    useGetDistrictLocationsQuery(districtId, {
      skip: locationType === 'DISTRICT' || !districtId,
    });

  const { data: allRulesData, isLoading: isLoadingRules } = useGetShippingZoneLocationRulesQuery({
    includeInactive: false,
  });

  const [createRule, { isLoading: isCreating }] = useCreateShippingZoneLocationRuleMutation();

  const districts = useMemo(() => districtsData?.data ?? [], [districtsData?.data]);

  const districtLocations = useMemo(() => {
    if (!districtLocationsData?.data) {
      return [];
    }

    return locationType === 'UPAZILA'
      ? districtLocationsData.data.upazilas
      : districtLocationsData.data.thanas;
  }, [districtLocationsData, locationType]);

  const selectedLocationId = locationType === 'DISTRICT' ? districtId : locationId;

  const selectedLocationName = useMemo(() => {
    if (locationType === 'DISTRICT') {
      return districts.find((district) => district._id === districtId)?.name;
    }

    return districtLocations.find((location) => location._id === locationId)?.name;
  }, [locationType, districtId, locationId, districts, districtLocations]);

  const activeRules = useMemo(() => allRulesData?.data ?? [], [allRulesData?.data]);

  const existingActiveRule = useMemo(() => {
    if (!selectedLocationId) {
      return null;
    }

    return (
      activeRules.find(
        (rule) => rule.locationType === locationType && rule.location?._id === selectedLocationId,
      ) ?? null
    );
  }, [activeRules, selectedLocationId, locationType]);

  const existingRuleZone = useMemo(() => {
    if (!existingActiveRule) {
      return null;
    }

    return zones.find((item) => item._id === existingActiveRule.shippingZone._id) ?? null;
  }, [existingActiveRule, zones]);

  const movingRule =
    movingRuleId && existingActiveRule?._id === movingRuleId ? existingActiveRule : null;

  const handleLocationTypeChange = (nextType: LocationType) => {
    setLocationType(nextType);
    setLocationId('');
    setError(null);
  };

  const handleDistrictChange = (nextDistrictId: string) => {
    setDistrictId(nextDistrictId);
    setLocationId('');
    setError(null);
  };

  const handleLocationChange = (nextLocationId: string) => {
    setLocationId(nextLocationId);
    setError(null);
  };

  const handleSubmit = async () => {
    setError(null);

    if (!selectedLocationId) {
      const validationMessage =
        locationType === 'DISTRICT'
          ? 'Please select a district.'
          : `Please select a ${locationType.toLowerCase()}.`;

      setError(validationMessage);
      return;
    }

    if (existingActiveRule) {
      if (existingRuleZone?._id === zone._id) {
        setError(`${selectedLocationName ?? 'This location'} is already assigned to ${zone.name}.`);
        return;
      }

      setMovingRuleId(existingActiveRule._id);
      return;
    }

    try {
      await createRule({
        shippingZoneId: zone._id,
        locationType,
        locationId: selectedLocationId,
        isActive: true,
      }).unwrap();

      toast.success(
        `${selectedLocationName ?? 'Shipping location'} added to ${zone.name} successfully.`,
      );

      onClose();
    } catch (err: unknown) {
      const message = getApiErrorMessage(err);

      setError(message);
      toast.error(message);
    }
  };

  if (movingRule && existingRuleZone) {
    return (
      <MoveShippingLocationDialog
        rule={movingRule}
        targetZone={zone}
        onClose={() => setMovingRuleId(null)}
        onSuccess={onClose}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-xl border border-[#DCE5DF] bg-white p-6 shadow-xl">
        {/* Header */}
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-[#164536]">Add Shipping Location</h2>

          <p className="mt-1 text-sm text-[#64756D]">
            Assign a Bangladesh location to{' '}
            <span className="font-semibold text-[#43564B]">{zone.name}</span>.
          </p>
        </div>

        <div className="space-y-4">
          {/* Location Type */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[#43564B]">
              Location Type
            </label>

            <select
              value={locationType}
              onChange={(event) => handleLocationTypeChange(event.target.value as LocationType)}
              className="h-10 w-full rounded-lg border border-[#C9D6CF] bg-white px-3 text-sm font-medium text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
            >
              <option value="DISTRICT">District</option>
              <option value="UPAZILA">Upazila</option>
              <option value="THANA">Thana</option>
            </select>
          </div>

          {/* District */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[#43564B]">District</label>

            <select
              value={districtId}
              onChange={(event) => handleDistrictChange(event.target.value)}
              disabled={isLoadingDistricts}
              className="h-10 w-full rounded-lg border border-[#C9D6CF] bg-white px-3 text-sm font-medium text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45] disabled:cursor-not-allowed disabled:bg-[#F3F6F4] disabled:text-[#8A9891]"
            >
              <option value="">
                {isLoadingDistricts ? 'Loading districts...' : 'Select district'}
              </option>

              {districts.map((district) => (
                <option key={district._id} value={district._id}>
                  {district.name}
                </option>
              ))}
            </select>
          </div>

          {/* Upazila / Thana */}
          {locationType !== 'DISTRICT' && (
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[#43564B]">
                {locationType === 'UPAZILA' ? 'Upazila' : 'Thana'}
              </label>

              <select
                value={locationId}
                onChange={(event) => handleLocationChange(event.target.value)}
                disabled={!districtId || isLoadingLocations}
                className="h-10 w-full rounded-lg border border-[#C9D6CF] bg-white px-3 text-sm font-medium text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45] disabled:cursor-not-allowed disabled:bg-[#F3F6F4] disabled:text-[#8A9891]"
              >
                <option value="">
                  {!districtId
                    ? 'Select district first'
                    : isLoadingLocations
                      ? 'Loading locations...'
                      : `Select ${locationType.toLowerCase()}`}
                </option>

                {districtLocations.map((location) => (
                  <option key={location._id} value={location._id}>
                    {location.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Existing Rule */}
        {existingActiveRule && existingRuleZone && (
          <div className="mt-4 rounded-lg border border-[#E7D6A8] bg-[#FFF9E8] p-3">
            <p className="text-sm font-semibold text-[#7A5B16]">Location already assigned</p>

            <p className="mt-1 text-sm text-[#8A6A24]">
              {selectedLocationName ?? 'This location'} is currently assigned to{' '}
              <strong className="font-semibold text-[#6F5110]">{existingRuleZone.name}</strong>.
            </p>

            <p className="mt-1 text-xs text-[#9A782E]">
              You can move it to {zone.name} instead of creating a duplicate rule.
            </p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#C9D6CF] bg-white px-4 py-2 text-sm font-semibold text-[#43564B] transition hover:bg-[#F8FAF9] hover:text-[#164536]"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={isCreating || isLoadingRules || !selectedLocationId}
            className="rounded-lg bg-[#1F5C45] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoadingRules
              ? 'Checking...'
              : isCreating
                ? 'Adding...'
                : existingActiveRule
                  ? 'Move Location'
                  : 'Add Location'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Error Helper */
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
    const message = (error as { error?: string }).error;

    if (message) {
      return message;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Failed to add this location. Please try again.';
}
