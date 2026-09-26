"use client";

import { Check, MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react";

import type { Address } from "@/features/address/types/address.types";

interface AddressListProps {
  addresses: Address[];
  selectedAddressId?: string;
  onSelect?: (addressId: string) => void;
  onAddNew?: () => void;
  onEdit?: (address: Address) => void;
  onDelete?: (addressId: string) => Promise<void>;
  onSetDefault?: (addressId: string) => Promise<void>;
  isLoading?: boolean;
  isDeleting?: boolean;
  isSettingDefault?: boolean;
}

const getParentLocationLabel = (type: Address["parentLocationType"]) => {
  return type === "UPAZILA" ? "Upazila" : "Thana";
};

export default function AddressList({
  addresses,
  selectedAddressId,
  onSelect,
  onAddNew,
  onEdit,
  onDelete,
  onSetDefault,
  isLoading = false,
  isDeleting = false,
  isSettingDefault = false,
}: AddressListProps) {
  /*
   * ==========================================
   * SELECT ADDRESS
   * ==========================================
   *
   * Parent component controls selectedAddressId.
   *
   * If no address is explicitly selected,
   * default address is visually selected.
   */

  const selectedId = selectedAddressId ?? addresses.find((address) => address.isDefault)?._id;

  const handleSelect = (addressId: string) => {
    onSelect?.(addressId);
  };

  /*
   * ==========================================
   * DELETE ADDRESS
   * ==========================================
   */

  const handleDelete = async (addressId: string) => {
    if (!onDelete) return;

    const confirmed = window.confirm("Are you sure you want to delete this address?");

    if (!confirmed) return;

    try {
      await onDelete(addressId);
    } catch (error) {
      console.error("Failed to delete address:", error);
    }
  };

  /*
   * ==========================================
   * LOADING
   * ==========================================
   */

  if (isLoading) {
    return (
      <section className="rounded-2xl border border-[#E8ECE8] bg-white p-5 sm:p-6">
        <div className="animate-pulse">
          <div className="h-6 w-40 rounded bg-[#E8ECE8]" />

          <div className="mt-5 space-y-4">
            <div className="h-32 rounded-2xl bg-[#F3F6F4]" />
            <div className="h-32 rounded-2xl bg-[#F3F6F4]" />
          </div>
        </div>
      </section>
    );
  }

  /*
   * ==========================================
   * EMPTY
   * ==========================================
   */

  if (addresses.length === 0) {
    return (
      <section className="rounded-2xl border border-[#E8ECE8] bg-white p-5 sm:p-6">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F1EC] text-[var(--color-primary)]">
            <MapPin size={25} strokeWidth={1.7} />
          </div>

          <h2 className="mt-4 text-lg font-semibold text-[var(--color-text)]">
            No delivery address
          </h2>

          <p className="mx-auto mt-1 max-w-sm text-sm leading-5 text-[#7A8A80]">
            Add an address to continue with your order.
          </p>

          {onAddNew && (
            <button
              type="button"
              onClick={onAddNew}
              className="
                mt-5
                inline-flex
                cursor-pointer
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-[var(--color-button)]
                px-5
                py-3
                text-sm
                font-medium
                text-white
                transition-colors
                hover:bg-[#24543E]
              "
            >
              <Plus size={17} strokeWidth={1.8} />
              Add New Address
            </button>
          )}
        </div>
      </section>
    );
  }

  /*
   * ==========================================
   * ADDRESS LIST
   * ==========================================
   */

  return (
    <section className="rounded-2xl border border-[#E8ECE8] bg-white p-5 sm:p-6">
      {/* HEADER */}

      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[var(--color-text)]">Delivery Address</h2>

          <p className="mt-1 text-sm text-[#7A8A80]">Select where you want your order delivered.</p>
        </div>

        {onAddNew && (
          <button
            type="button"
            onClick={onAddNew}
            className="
              inline-flex
              cursor-pointer
              items-center
              gap-1.5
              rounded-xl
              border
              border-[var(--color-primary)]
              px-3.5
              py-2.5
              text-sm
              font-medium
              text-[var(--color-primary)]
              transition-colors
              hover:bg-[#E8F1EC]
            "
          >
            <Plus size={16} strokeWidth={1.8} />

            <span className="hidden sm:inline">Add New</span>

            <span className="sm:hidden">Add</span>
          </button>
        )}
      </div>

      {/* ADDRESSES */}

      <div className="mt-5 space-y-3">
        {addresses.map((address) => {
          const isSelected = selectedId === address._id;

          const parentLocationLabel = getParentLocationLabel(address.parentLocationType);

          return (
            <div
              key={address._id}
              className={`
                relative
                rounded-2xl
                border
                p-4
                transition-all
                ${
                  isSelected
                    ? "border-[var(--color-primary)] bg-[#F8FBF9] shadow-[0_2px_8px_rgba(31,92,69,0.08)]"
                    : "border-[#E8ECE8] bg-white hover:border-[#C7D4CB]"
                }
              `}
            >
              {/* SELECT AREA */}

              <button
                type="button"
                onClick={() => handleSelect(address._id)}
                className="block w-full cursor-pointer text-left"
              >
                <div className="flex items-start gap-3">
                  {/* RADIO */}

                  <span
                    className={`
                      mt-0.5
                      flex
                      h-5
                      w-5
                      shrink-0
                      items-center
                      justify-center
                      rounded-full
                      border
                      ${isSelected ? "border-[var(--color-primary)] bg-[var(--color-button)]" : "border-[#B7C3BA] bg-white"}
                    `}
                  >
                    {isSelected && <Check size={13} strokeWidth={2.5} className="text-white" />}
                  </span>

                  {/* ADDRESS DETAILS */}

                  <div className="min-w-0 flex-1">
                    {/* NAME + BADGES */}

                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-[var(--color-text)]">
                        {address.firstName} {address.lastName}
                      </h3>

                      <span className="rounded-md bg-[#E8F1EC] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--color-primary)]">
                        {address.label}
                      </span>

                      {address.isDefault && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#F4EEDF] px-2 py-0.5 text-[10px] font-semibold text-[#9E7D4C]">
                          <Star size={10} fill="currentColor" />
                          Default
                        </span>
                      )}
                    </div>

                    {/* PHONE */}

                    <p className="mt-1 text-sm text-[#55655B]">{address.phone}</p>

                    {/* ADDRESS LINE */}

                    <p className="mt-2 text-sm leading-5 text-[#6F8075]">{address.addressLine}</p>

                    {/* LOCATION */}

                    <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm leading-5 text-[#6F8075]">
                      {address.areaName && (
                        <>
                          <span>{address.areaName}</span>

                          <span aria-hidden="true">,</span>
                        </>
                      )}

                      <span>{address.parentLocationName}</span>

                      <span className="text-xs text-[#9AA59E]">({parentLocationLabel})</span>

                      <span aria-hidden="true">,</span>

                      <span>{address.districtName}</span>

                      {address.postalCode && (
                        <>
                          <span aria-hidden="true">,</span>

                          <span>{address.postalCode}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </button>

              {/* ACTIONS */}

              <div className="mt-3 flex items-center gap-3 border-t border-[#E8ECE8] pt-3 pl-8">
                {onEdit && (
                  <button
                    type="button"
                    onClick={() => onEdit(address)}
                    className="
                      inline-flex
                      cursor-pointer
                      items-center
                      gap-1.5
                      text-xs
                      font-medium
                      text-[#6F8075]
                      transition-colors
                      hover:text-[var(--color-primary)]
                    "
                  >
                    <Pencil size={14} strokeWidth={1.8} />
                    Edit
                  </button>
                )}

                {onSetDefault && !address.isDefault && (
                  <button
                    type="button"
                    onClick={() => onSetDefault(address._id)}
                    disabled={isSettingDefault}
                    className="
                        inline-flex
                        cursor-pointer
                        items-center
                        gap-1.5
                        text-xs
                        font-medium
                        text-[#6F8075]
                        transition-colors
                        hover:text-[var(--color-primary)]
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                      "
                  >
                    <Star size={14} strokeWidth={1.8} />

                    {isSettingDefault ? "Updating..." : "Make Default"}
                  </button>
                )}

                {onDelete && (
                  <button
                    type="button"
                    onClick={() => handleDelete(address._id)}
                    disabled={isDeleting}
                    className="
                      inline-flex
                      cursor-pointer
                      items-center
                      gap-1.5
                      text-xs
                      font-medium
                      text-[#B44A43]
                      transition-colors
                      hover:text-[#963D37]
                      disabled:cursor-not-allowed
                      disabled:opacity-50
                    "
                  >
                    <Trash2 size={14} strokeWidth={1.8} />

                    {isDeleting ? "Deleting..." : "Delete"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
