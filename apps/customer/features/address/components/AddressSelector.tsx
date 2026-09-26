"use client";

import { Check, MapPin, Plus } from "lucide-react";

import type { Address } from "@/features/address/types/address.types";

interface AddressSelectorProps {
  addresses: Address[];
  selectedAddressId: string | null;
  onSelect: (addressId: string) => void;
  onAddNew: () => void;
  isLoading?: boolean;
}

const getParentLocationLabel = (type: Address["parentLocationType"]) => {
  return type === "UPAZILA" ? "Upazila" : "Thana";
};

export default function AddressSelector({
  addresses,
  selectedAddressId,
  onSelect,
  onAddNew,
  isLoading = false,
}: AddressSelectorProps) {
  /*
   * ==========================================
   * LOADING
   * ==========================================
   */

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-5 w-32 animate-pulse rounded bg-[#E8ECE8]" />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-40 animate-pulse rounded-2xl bg-[#F1F4F1]" />
          <div className="h-40 animate-pulse rounded-2xl bg-[#F1F4F1]" />
        </div>
      </div>
    );
  }

  /*
   * ==========================================
   * UI
   * ==========================================
   */

  return (
    <section>
      {/* HEADER */}

      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[var(--color-text)]">Delivery Address</h2>

          <p className="mt-1 text-sm text-[#7A8A80]">Select where you want your order delivered.</p>
        </div>
      </div>

      {/* ADDRESS LIST */}

      {addresses.length > 0 && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {addresses.map((address) => {
            const isSelected = selectedAddressId === address._id;

            const parentLocationLabel = getParentLocationLabel(address.parentLocationType);

            return (
              <button
                key={address._id}
                type="button"
                onClick={() => onSelect(address._id)}
                className={`
                  relative
                  w-full
                  rounded-2xl
                  border
                  p-4
                  text-left
                  transition-all
                  duration-200
                  ${
                    isSelected
                      ? "border-[var(--color-primary)] bg-[#F4F8F5] shadow-[0_4px_12px_rgba(47,107,79,0.08)]"
                      : "border-[#E8ECE8] bg-white hover:border-[#BFCBC3] hover:shadow-[0_4px_12px_rgba(15,23,42,0.06)]"
                  }
                `}
              >
                {/* SELECTED INDICATOR */}

                <span
                  className={`
                    absolute
                    right-4
                    top-4
                    flex
                    h-5
                    w-5
                    items-center
                    justify-center
                    rounded-full
                    border
                    ${
                      isSelected
                        ? "border-[var(--color-primary)] bg-[var(--color-button)] text-white"
                        : "border-[#C8D2CB] bg-white"
                    }
                  `}
                >
                  {isSelected && <Check size={12} strokeWidth={2.5} />}
                </span>

                {/* LABEL */}

                <div className="flex items-center gap-2 pr-8">
                  <MapPin
                    size={17}
                    strokeWidth={1.8}
                    className={isSelected ? "text-[var(--color-primary)]" : "text-[#7A8A80]"}
                  />

                  <span className="text-sm font-semibold text-[#334139]">{address.label}</span>

                  {address.isDefault && (
                    <span className="rounded-md bg-[#E8F1EC] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--color-primary)]">
                      Default
                    </span>
                  )}
                </div>

                {/* NAME */}

                <p className="mt-3 text-sm font-medium text-[var(--color-text)]">
                  {address.firstName} {address.lastName}
                </p>

                {/* PHONE */}

                <p className="mt-1 text-xs text-[#6F8075]">{address.phone}</p>

                {/* ADDRESS */}

                <p className="mt-2 text-xs leading-5 text-[#7A8A80]">{address.addressLine}</p>

                {/* LOCATION */}

                <p className="mt-1 text-xs leading-5 text-[#7A8A80]">
                  {address.areaName && <>{address.areaName}, </>}
                  {address.parentLocationName}
                  <span className="text-[#9AA59E]"> ({parentLocationLabel})</span>,{" "}
                  {address.districtName}
                  {address.postalCode ? ` - ${address.postalCode}` : ""}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* ADD NEW ADDRESS */}

      <button
        type="button"
        onClick={onAddNew}
        className="
          mt-4
          flex
          w-full
          cursor-pointer
          items-center
          justify-center
          gap-2
          rounded-2xl
          border
          border-dashed
          border-[#C8D2CB]
          bg-white
          px-4
          py-4
          text-sm
          font-medium
          text-[var(--color-primary)]
          transition-all
          duration-200
          hover:border-[var(--color-primary)]
          hover:bg-[#F4F8F5]
        "
      >
        <Plus size={17} strokeWidth={1.9} />
        Add New Address
      </button>
    </section>
  );
}
