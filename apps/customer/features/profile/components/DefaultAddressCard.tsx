"use client";

import { useRouter } from "next/navigation";
import { AddressSummary } from "@/store/api/userApi";

interface DefaultAddressCardProps {
  address: AddressSummary | null;
}

export default function DefaultAddressCard({ address }: DefaultAddressCardProps) {
  const router = useRouter();

  /*
   * =====================================================
   * VIEW ALL ADDRESSES
   * =====================================================
   */

  const handleViewAddresses = () => {
    router.push("/address");
  };

  /*
   * =====================================================
   * EDIT ADDRESS
   * =====================================================
   */

  const handleEditAddress = () => {
    if (!address) return;

    router.push(`/address?edit=${address._id}`);
  };

  /*
   * =====================================================
   * EMPTY STATE
   * =====================================================
   */

  if (!address) {
    return (
      <section className="rounded-2xl border border-[#E5EAE6] bg-white p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[var(--color-text)]">Default Address</h2>

          <button
            type="button"
            onClick={handleViewAddresses}
            className="
              cursor-pointer
              text-sm
              font-medium
              text-[var(--color-primary)]
              transition-colors
              hover:text-[#174936]
              hover:underline
            "
          >
            Add Address
          </button>
        </div>

        <div className="flex min-h-32 items-center justify-center">
          <p className="text-sm text-[#64766A]">No default address available.</p>
        </div>
      </section>
    );
  }

  /*
   * =====================================================
   * DEFAULT ADDRESS
   * =====================================================
   */

  return (
    <section className="rounded-2xl border border-[#E5EAE6] bg-white p-5">
      {/* HEADER */}

      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[var(--color-text)]">Default Address</h2>

          <p className="mt-1 text-xs text-[#64766A]">{address.label}</p>
        </div>

        {/* Default Badge */}

        <span
          className="
            rounded-full
            bg-[#E8F0EC]
            px-3
            py-1
            text-xs
            font-medium
            text-[var(--color-primary)]
          "
        >
          Default
        </span>
      </div>

      {/* ADDRESS INFORMATION */}

      <div className="mt-5 space-y-2 border-t border-[#E5EAE6] pt-5">
        <p className="font-medium text-[var(--color-text)]">
          {address.firstName} {address.lastName}
        </p>

        <p className="text-sm text-[#64766A]">{address.addressLine}</p>

        <p className="text-sm text-[#64766A]">
          {address.area}, {address.district}
        </p>

        <p className="text-sm text-[#64766A]">
          {address.division}
          {address.postalCode ? ` - ${address.postalCode}` : ""}
        </p>

        <p className="pt-1 text-sm text-[#64766A]">Phone: {address.phone}</p>

        <p className="text-sm text-[#64766A]">Email: {address.email}</p>
      </div>

      {/* ACTIONS */}

      <div className="mt-5 flex flex-wrap gap-3 border-t border-[#E5EAE6] pt-5">
        {/* EDIT */}

        <button
          type="button"
          onClick={handleEditAddress}
          className="
            cursor-pointer
            rounded-lg
            border
            border-[#C9D6CF]
            px-4
            py-2
            text-sm
            font-medium
            text-[var(--color-primary)]
            transition-all
            duration-200
            hover:border-[var(--color-primary)]
            hover:bg-[#F1F6F3]
          "
        >
          Edit
        </button>

        {/* VIEW ALL */}

        <button
          type="button"
          onClick={handleViewAddresses}
          className="
            cursor-pointer
            rounded-lg
            border
            border-[#C9D6CF]
            px-4
            py-2
            text-sm
            font-medium
            text-[var(--color-primary)]
            transition-all
            duration-200
            hover:border-[var(--color-primary)]
            hover:bg-[#F1F6F3]
          "
        >
          View All Addresses
        </button>
      </div>
    </section>
  );
}
