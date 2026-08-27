"use client";

import { FormEvent, useState } from "react";
import { X } from "lucide-react";

import type {
  Address,
  AddressLabel,
  CreateAddressPayload,
} from "@/features/address/types/address.types";

interface AddressFormProps {
  onSubmit: (data: CreateAddressPayload) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
  editingAddress?: Address | null;
}

interface FormState {
  firstName: string;
  lastName: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  addressLine: string;
  postalCode: string;
  label: AddressLabel;
  isDefault: boolean;
}

const initialForm: FormState = {
  firstName: "",
  lastName: "",
  phone: "",
  division: "",
  district: "",
  area: "",
  addressLine: "",
  postalCode: "",
  label: "Home",
  isDefault: false,
};

const getFormFromAddress = (address: Address): FormState => ({
  firstName: address.firstName,
  lastName: address.lastName,
  phone: address.phone,
  division: address.division,
  district: address.district,
  area: address.area,
  addressLine: address.addressLine,
  postalCode: address.postalCode ?? "",
  label: address.label,
  isDefault: address.isDefault,
});

export default function AddressForm({
  onSubmit,
  onCancel,
  isSubmitting = false,
  editingAddress = null,
}: AddressFormProps) {
  /*
   * =====================================================
   * INITIAL FORM
   * =====================================================
   *
   * The initial state is derived from editingAddress only
   * when the component is mounted.
   *
   * The parent should remount this component when switching
   * between add/edit modes.
   */

  const [form, setForm] = useState<FormState>(() =>
    editingAddress ? getFormFromAddress(editingAddress) : initialForm
  );

  const [error, setError] = useState("");

  /*
   * =====================================================
   * UPDATE FIELD
   * =====================================================
   */

  const updateField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  /*
   * =====================================================
   * SUBMIT
   * =====================================================
   */

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");

    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.phone.trim() ||
      !form.division.trim() ||
      !form.district.trim() ||
      !form.area.trim() ||
      !form.addressLine.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    try {
      await onSubmit({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
        division: form.division.trim(),
        district: form.district.trim(),
        area: form.area.trim(),
        addressLine: form.addressLine.trim(),
        postalCode: form.postalCode.trim() || undefined,
        label: form.label,
        isDefault: form.isDefault,
      });
    } catch (submitError) {
      console.error("Failed to save address:", submitError);

      setError("Unable to save address. Please try again.");
    }
  };

  /*
   * =====================================================
   * RENDER
   * =====================================================
   */

  return (
    <section className="rounded-2xl border border-[#E8ECE8] bg-white p-5 sm:p-6">
      {/* HEADER */}

      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#1F2923]">
            {editingAddress ? "Edit Address" : "Add New Address"}
          </h2>

          <p className="mt-1 text-sm text-[#7A8A80]">
            {editingAddress
              ? "Update your delivery address details."
              : "Enter the address where your order should be delivered."}
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          aria-label="Close address form"
          className="
            flex
            h-9
            w-9
            shrink-0
            cursor-pointer
            items-center
            justify-center
            rounded-full
            text-[#7A8A80]
            transition-colors
            hover:bg-[#F3F6F4]
            hover:text-[#334139]
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          <X size={18} strokeWidth={1.8} />
        </button>
      </div>

      {/* FORM */}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {/* NAME */}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="firstName" className="text-sm font-medium text-[#334139]">
              First Name
            </label>

            <input
              id="firstName"
              type="text"
              value={form.firstName}
              onChange={(event) => updateField("firstName", event.target.value)}
              disabled={isSubmitting}
              placeholder="First name"
              className="
                mt-2
                h-11
                w-full
                rounded-xl
                border
                border-[#D4DCD6]
                bg-white
                px-3.5
                text-sm
                text-[#1F2923]
                outline-none
                transition-colors
                placeholder:text-[#A0ACA4]
                focus:border-[#2F6B4F]
                disabled:bg-[#F3F6F4]
              "
            />
          </div>

          <div>
            <label htmlFor="lastName" className="text-sm font-medium text-[#334139]">
              Last Name
            </label>

            <input
              id="lastName"
              type="text"
              value={form.lastName}
              onChange={(event) => updateField("lastName", event.target.value)}
              disabled={isSubmitting}
              placeholder="Last name"
              className="
                mt-2
                h-11
                w-full
                rounded-xl
                border
                border-[#D4DCD6]
                bg-white
                px-3.5
                text-sm
                text-[#1F2923]
                outline-none
                transition-colors
                placeholder:text-[#A0ACA4]
                focus:border-[#2F6B4F]
                disabled:bg-[#F3F6F4]
              "
            />
          </div>
        </div>

        {/* PHONE */}

        <div>
          <label htmlFor="phone" className="text-sm font-medium text-[#334139]">
            Phone Number
          </label>

          <input
            id="phone"
            type="tel"
            value={form.phone}
            onChange={(event) => updateField("phone", event.target.value)}
            disabled={isSubmitting}
            placeholder="01XXXXXXXXX"
            className="
              mt-2
              h-11
              w-full
              rounded-xl
              border
              border-[#D4DCD6]
              bg-white
              px-3.5
              text-sm
              text-[#1F2923]
              outline-none
              transition-colors
              placeholder:text-[#A0ACA4]
              focus:border-[#2F6B4F]
              disabled:bg-[#F3F6F4]
            "
          />
        </div>

        {/* LOCATION */}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="division" className="text-sm font-medium text-[#334139]">
              Division
            </label>

            <input
              id="division"
              type="text"
              value={form.division}
              onChange={(event) => updateField("division", event.target.value)}
              disabled={isSubmitting}
              placeholder="e.g. Dhaka"
              className="
                mt-2
                h-11
                w-full
                rounded-xl
                border
                border-[#D4DCD6]
                bg-white
                px-3.5
                text-sm
                text-[#1F2923]
                outline-none
                transition-colors
                placeholder:text-[#A0ACA4]
                focus:border-[#2F6B4F]
                disabled:bg-[#F3F6F4]
              "
            />
          </div>

          <div>
            <label htmlFor="district" className="text-sm font-medium text-[#334139]">
              District
            </label>

            <input
              id="district"
              type="text"
              value={form.district}
              onChange={(event) => updateField("district", event.target.value)}
              disabled={isSubmitting}
              placeholder="e.g. Dhaka"
              className="
                mt-2
                h-11
                w-full
                rounded-xl
                border
                border-[#D4DCD6]
                bg-white
                px-3.5
                text-sm
                text-[#1F2923]
                outline-none
                transition-colors
                placeholder:text-[#A0ACA4]
                focus:border-[#2F6B4F]
                disabled:bg-[#F3F6F4]
              "
            />
          </div>
        </div>

        {/* AREA */}

        <div>
          <label htmlFor="area" className="text-sm font-medium text-[#334139]">
            Area
          </label>

          <input
            id="area"
            type="text"
            value={form.area}
            onChange={(event) => updateField("area", event.target.value)}
            disabled={isSubmitting}
            placeholder="e.g. Mirpur"
            className="
              mt-2
              h-11
              w-full
              rounded-xl
              border
              border-[#D4DCD6]
              bg-white
              px-3.5
              text-sm
              text-[#1F2923]
              outline-none
              transition-colors
              placeholder:text-[#A0ACA4]
              focus:border-[#2F6B4F]
              disabled:bg-[#F3F6F4]
            "
          />
        </div>

        {/* ADDRESS */}

        <div>
          <label htmlFor="addressLine" className="text-sm font-medium text-[#334139]">
            Full Address
          </label>

          <textarea
            id="addressLine"
            value={form.addressLine}
            onChange={(event) => updateField("addressLine", event.target.value)}
            disabled={isSubmitting}
            rows={3}
            placeholder="House, road, apartment, floor, etc."
            className="
              mt-2
              w-full
              resize-none
              rounded-xl
              border
              border-[#D4DCD6]
              bg-white
              px-3.5
              py-3
              text-sm
              leading-5
              text-[#1F2923]
              outline-none
              transition-colors
              placeholder:text-[#A0ACA4]
              focus:border-[#2F6B4F]
              disabled:bg-[#F3F6F4]
            "
          />
        </div>

        {/* POSTAL CODE */}

        <div>
          <label htmlFor="postalCode" className="text-sm font-medium text-[#334139]">
            Postal Code
            <span className="ml-1 text-xs font-normal text-[#9AA59E]">(Optional)</span>
          </label>

          <input
            id="postalCode"
            type="text"
            value={form.postalCode}
            onChange={(event) => updateField("postalCode", event.target.value)}
            disabled={isSubmitting}
            placeholder="Postal code"
            className="
              mt-2
              h-11
              w-full
              rounded-xl
              border
              border-[#D4DCD6]
              bg-white
              px-3.5
              text-sm
              text-[#1F2923]
              outline-none
              transition-colors
              placeholder:text-[#A0ACA4]
              focus:border-[#2F6B4F]
              disabled:bg-[#F3F6F4]
            "
          />
        </div>

        {/* LABEL */}

        <div>
          <p className="text-sm font-medium text-[#334139]">Address Type</p>

          <div className="mt-2 flex flex-wrap gap-2">
            {(["Home", "Office", "Other"] as AddressLabel[]).map((label) => {
              const isSelected = form.label === label;

              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => updateField("label", label)}
                  disabled={isSubmitting}
                  className={`
                    cursor-pointer
                    rounded-xl
                    border
                    px-4
                    py-2
                    text-sm
                    font-medium
                    transition-colors
                    ${
                      isSelected
                        ? "border-[#2F6B4F] bg-[#E8F1EC] text-[#2F6B4F]"
                        : "border-[#D4DCD6] bg-white text-[#6F8075] hover:border-[#AEBBB2] hover:bg-[#F7F9F7]"
                    }
                  `}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* DEFAULT */}

        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={form.isDefault}
            onChange={(event) => updateField("isDefault", event.target.checked)}
            disabled={isSubmitting}
            className="mt-0.5 h-4 w-4 cursor-pointer accent-[#2F6B4F]"
          />

          <span>
            <span className="block text-sm font-medium text-[#334139]">
              Make this my default address
            </span>

            <span className="mt-0.5 block text-xs text-[#7A8A80]">
              This address will be selected automatically next time.
            </span>
          </span>
        </label>

        {/* ERROR */}

        {error && (
          <p className="rounded-xl bg-[#FDF0EF] px-4 py-3 text-sm text-[#B44A43]">{error}</p>
        )}

        {/* ACTIONS */}

        <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="
              cursor-pointer
              rounded-xl
              border
              border-[#D4DCD6]
              bg-white
              px-5
              py-3
              text-sm
              font-medium
              text-[#55655B]
              transition-colors
              hover:bg-[#F5F7F5]
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="
              cursor-pointer
              rounded-xl
              bg-[#2F6B4F]
              px-5
              py-3
              text-sm
              font-medium
              text-white
              transition-colors
              hover:bg-[#24543E]
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >
            {isSubmitting
              ? editingAddress
                ? "Updating..."
                : "Saving..."
              : editingAddress
                ? "Update Address"
                : "Save Address"}
          </button>
        </div>
      </form>
    </section>
  );
}
