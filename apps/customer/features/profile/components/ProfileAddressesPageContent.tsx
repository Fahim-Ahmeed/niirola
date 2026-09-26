"use client";

import { useState } from "react";
import { AlertCircle, ArrowLeft, MapPin } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

import AddressForm from "@/features/address/components/AddressForm";
import AddressList from "@/features/address/components/AddressList";
import { useAddresses } from "@/features/address/hooks/useAddress";

import type {
  Address,
  CreateAddressPayload,
  UpdateAddressPayload,
} from "@/features/address/types/address.types";

export default function ProfileAddressesPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const {
    addresses,
    isLoading,
    isCreating,
    createAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    isUpdating,
    isDeleting,
    isSettingDefault,
    error,
  } = useAddresses();

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [localError, setLocalError] = useState("");

  /*
   * =====================================================
   * EDIT QUERY PARAM
   * =====================================================
   */

  const editAddressId = searchParams.get("edit");

  /*
   * =====================================================
   * ADDRESS FROM QUERY PARAM
   * =====================================================
   *
   * No useEffect.
   * We derive the address directly from the current data.
   */

  const addressFromQuery = editAddressId
    ? (addresses.find((address) => address._id === editAddressId) ?? null)
    : null;

  /*
   * =====================================================
   * ACTIVE EDITING ADDRESS
   * =====================================================
   *
   * Local state is used when the user clicks Edit from
   * AddressList.
   *
   * Query-param address is used when coming from Profile.
   */

  const activeEditingAddress = editingAddress ?? addressFromQuery;

  /*
   * =====================================================
   * SHOULD SHOW FORM
   * =====================================================
   */

  const shouldShowAddressForm = showAddressForm || Boolean(editAddressId && addressFromQuery);

  /*
   * =====================================================
   * ADD ADDRESS
   * =====================================================
   */

  const handleAddNew = () => {
    setEditingAddress(null);
    setLocalError("");
    setShowAddressForm(true);

    router.replace("/address");
  };

  /*
   * =====================================================
   * EDIT ADDRESS
   * =====================================================
   */

  const handleEdit = (address: Address) => {
    setEditingAddress(address);
    setLocalError("");
    setShowAddressForm(true);

    router.replace(`/address?edit=${address._id}`);
  };

  /*
   * =====================================================
   * CANCEL FORM
   * =====================================================
   */

  const handleCancel = () => {
    setEditingAddress(null);
    setLocalError("");
    setShowAddressForm(false);

    router.replace("/address");
  };

  /*
   * =====================================================
   * SAVE ADDRESS
   * =====================================================
   */

  const handleSave = async (data: CreateAddressPayload | UpdateAddressPayload) => {
    setLocalError("");

    try {
      if (activeEditingAddress) {
        await updateAddress(activeEditingAddress._id, data as UpdateAddressPayload);
      } else {
        await createAddress(data as CreateAddressPayload);
      }

      setEditingAddress(null);
      setShowAddressForm(false);

      router.replace("/address");
    } catch (saveError) {
      console.error("Failed to save address:", saveError);

      setLocalError("Unable to save the address. Please try again.");

      throw saveError;
    }
  };

  /*
   * =====================================================
   * DELETE ADDRESS
   * =====================================================
   */

  const handleDelete = async (addressId: string) => {
    setLocalError("");

    try {
      await deleteAddress(addressId);
    } catch (deleteError) {
      console.error("Failed to delete address:", deleteError);

      setLocalError("Unable to delete the address. Please try again.");

      throw deleteError;
    }
  };

  /*
   * =====================================================
   * SET DEFAULT
   * =====================================================
   */

  const handleSetDefault = async (addressId: string) => {
    setLocalError("");

    try {
      await setDefaultAddress(addressId);
    } catch (defaultError) {
      console.error("Failed to change default address:", defaultError);

      setLocalError("Unable to change the default address. Please try again.");

      throw defaultError;
    }
  };

  /*
   * =====================================================
   * LOADING
   * =====================================================
   */

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-[#E8ECE8]" />

        <div className="space-y-4">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-40 animate-pulse rounded-2xl border border-[#E8ECE8] bg-[#F8FBF9]"
            />
          ))}
        </div>
      </div>
    );
  }

  /*
   * =====================================================
   * ADDRESS API ERROR
   * =====================================================
   */

  if (error && addresses.length === 0) {
    return (
      <div className="flex min-h-[400px] items-center justify-center rounded-2xl border border-[#E8ECE8] bg-white p-6">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FDF0EF] text-[#B44A43]">
            <AlertCircle size={24} />
          </div>

          <h2 className="mt-4 text-lg font-semibold text-[var(--color-text)]">
            Unable to load addresses
          </h2>

          <p className="mt-1 text-sm text-[#7A8A80]">
            Something went wrong while loading your saved addresses.
          </p>
        </div>
      </div>
    );
  }

  /*
   * =====================================================
   * QUERY ADDRESS NOT FOUND
   * =====================================================
   *
   * At this point loading is finished.
   * If ?edit= exists but no matching address exists,
   * show a proper not-found state.
   */

  if (editAddressId && !addressFromQuery && !editingAddress) {
    return (
      <div className="flex min-h-[400px] items-center justify-center rounded-2xl border border-[#E8ECE8] bg-white p-6">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FDF0EF] text-[#B44A43]">
            <AlertCircle size={24} />
          </div>

          <h2 className="mt-4 text-lg font-semibold text-[var(--color-text)]">Address not found</h2>

          <p className="mt-1 text-sm text-[#7A8A80]">The selected address could not be found.</p>

          <button
            type="button"
            onClick={() => router.replace("/address")}
            className="mt-5 inline-flex cursor-pointer items-center justify-center rounded-xl bg-[var(--color-button)] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#24543E]"
          >
            Back to Addresses
          </button>
        </div>
      </div>
    );
  }

  /*
   * =====================================================
   * ADDRESS FORM
   * =====================================================
   */

  if (shouldShowAddressForm) {
    return (
      <div className="space-y-6">
        {/* HEADER */}

        <div>
          <button
            type="button"
            onClick={handleCancel}
            className="mb-4 inline-flex cursor-pointer items-center gap-1.5 text-sm text-[#6F8075] transition-colors hover:text-[var(--color-primary)]"
          >
            <ArrowLeft size={16} />
            Back to Addresses
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F1EC] text-[var(--color-primary)]">
              <MapPin size={20} strokeWidth={1.8} />
            </div>

            <div>
              <h1 className="text-2xl font-semibold text-[var(--color-text)] sm:text-3xl">
                {activeEditingAddress ? "Edit Address" : "Add New Address"}
              </h1>

              <p className="mt-1 text-sm text-[#7A8A80]">
                {activeEditingAddress
                  ? "Update your saved delivery address."
                  : "Add a new delivery address to your account."}
              </p>
            </div>
          </div>
        </div>

        {/* ERROR */}

        {localError && (
          <div className="flex items-start gap-3 rounded-xl bg-[#FDF0EF] px-4 py-3 text-sm text-[#B44A43]">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />

            <span>{localError}</span>
          </div>
        )}

        {/* FORM */}

        <div className="rounded-2xl border border-[#E8ECE8] bg-white p-5 sm:p-6">
          <AddressForm
            key={activeEditingAddress?._id ?? "new-address"}
            editingAddress={activeEditingAddress}
            onSubmit={handleSave}
            onCancel={handleCancel}
            isSubmitting={isCreating || isUpdating}
          />
        </div>
      </div>
    );
  }

  /*
   * =====================================================
   * MAIN
   * =====================================================
   */

  return (
    <div className="space-y-6">
      {/* HEADER */}

      <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F1EC] text-[var(--color-primary)]">
              <MapPin size={20} strokeWidth={1.8} />
            </div>

            <div>
              <h1 className="text-2xl font-semibold text-[var(--color-text)] sm:text-3xl">
                My Addresses
              </h1>

              <p className="mt-1 text-sm text-[#7A8A80]">Manage your saved delivery addresses.</p>
            </div>
          </div>
        </div>
      </div>

      {/* ERROR */}

      {localError && (
        <div className="flex items-start gap-3 rounded-xl bg-[#FDF0EF] px-4 py-3 text-sm text-[#B44A43]">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />

          <span>{localError}</span>
        </div>
      )}

      {/* ADDRESS LIST */}

      {addresses.length === 0 ? (
        <div className="flex min-h-[360px] items-center justify-center rounded-2xl border border-[#E8ECE8] bg-white p-6">
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E8F1EC] text-[var(--color-primary)]">
              <MapPin size={28} strokeWidth={1.8} />
            </div>

            <h2 className="mt-5 text-xl font-semibold text-[var(--color-text)]">
              No Saved Addresses
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#7A8A80]">
              Add a delivery address so you can complete checkout faster.
            </p>

            <button
              type="button"
              onClick={handleAddNew}
              className="mt-5 inline-flex cursor-pointer items-center justify-center rounded-xl bg-[var(--color-button)] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#24543E]"
            >
              Add Your First Address
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E8ECE8] bg-white p-4 sm:p-6">
          <AddressList
            addresses={addresses}
            onAddNew={handleAddNew}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onSetDefault={handleSetDefault}
            isDeleting={isDeleting}
            isSettingDefault={isSettingDefault}
          />
        </div>
      )}
    </div>
  );
}
