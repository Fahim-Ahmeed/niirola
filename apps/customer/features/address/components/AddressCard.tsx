"use client";

import { type ChangeEvent, type FormEvent, useMemo, useState } from "react";
import { X } from "lucide-react";

import type {
  Address,
  AddressLabel,
  CreateAddressPayload,
} from "@/features/address/types/address.types";

import {
  useGetAllDistrictsQuery,
  useGetAreasQuery,
  useGetDistrictLocationsQuery,
} from "@/features/location/api/locationApi";

import type {
  DistrictLocationItem,
  ParentLocationType,
} from "@/features/location/types/location.types";

interface AddressFormProps {
  onSubmit: (data: CreateAddressPayload) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
  editingAddress?: Address | null;
}

interface FormState {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;

  district: string;

  parentLocation: string;
  parentLocationType: ParentLocationType | "";

  area: string;

  addressLine: string;
  postalCode: string;

  label: AddressLabel;
  isDefault: boolean;
}

const initialForm: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",

  district: "",

  parentLocation: "",
  parentLocationType: "",

  area: "",

  addressLine: "",
  postalCode: "",

  label: "Home",
  isDefault: false,
};

const getFormFromAddress = (address: Address): FormState => ({
  firstName: address.firstName,
  lastName: address.lastName,
  email: address.email,
  phone: address.phone,

  district: address.district,

  parentLocation: address.parentLocation,
  parentLocationType: address.parentLocationType,

  area: address.area ?? "",

  addressLine: address.addressLine,
  postalCode: address.postalCode ?? "",

  label: address.label,
  isDefault: address.isDefault,
});

const getLocationLabel = (type: ParentLocationType): string => {
  return type === "UPAZILA" ? "Upazila" : "Thana";
};

export default function AddressForm({
  onSubmit,
  onCancel,
  isSubmitting = false,
  editingAddress = null,
}: AddressFormProps) {
  /*
   * =====================================================
   * FORM STATE
   * =====================================================
   */

  const [form, setForm] = useState<FormState>(() =>
    editingAddress ? getFormFromAddress(editingAddress) : initialForm
  );

  const [error, setError] = useState("");

  /*
   * =====================================================
   * LOCATION DATA
   * =====================================================
   *
   * Customer flow:
   *
   * District
   *    ↓
   * Location
   *    ├── Upazila → Area
   *    └── Thana
   *
   * Division is intentionally not selected here.
   */

  const { data: districtsData, isLoading: isDistrictsLoading } = useGetAllDistrictsQuery();

  const { data: districtLocationsData, isLoading: isDistrictLocationsLoading } =
    useGetDistrictLocationsQuery(form.district, {
      skip: !form.district,
    });

  const { data: areasData, isLoading: isAreasLoading } = useGetAreasQuery(form.parentLocation, {
    skip: !form.parentLocation || form.parentLocationType !== "UPAZILA",
  });

  const districts = districtsData?.data ?? [];

  const locations = useMemo<DistrictLocationItem[]>(() => {
    const upazilas = districtLocationsData?.data?.upazilas ?? [];

    const thanas = districtLocationsData?.data?.thanas ?? [];

    return [...upazilas, ...thanas];
  }, [districtLocationsData]);

  const areas = areasData?.data ?? [];

  /*
   * =====================================================
   * SELECTED LOCATION
   * =====================================================
   */

  const selectedLocation = useMemo(
    () => locations.find((location) => location._id === form.parentLocation),
    [locations, form.parentLocation]
  );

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
   * DISTRICT CHANGE
   * =====================================================
   */

  const handleDistrictChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const districtId = event.target.value;

    setForm((current) => ({
      ...current,

      district: districtId,

      parentLocation: "",
      parentLocationType: "",

      area: "",
    }));

    setError("");
  };

  /*
   * =====================================================
   * PARENT LOCATION CHANGE
   * =====================================================
   */

  const handleParentLocationChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const parentLocationId = event.target.value;

    const location = locations.find((item) => item._id === parentLocationId);

    setForm((current) => ({
      ...current,

      parentLocation: parentLocationId,

      parentLocationType: location?.type ?? "",

      area: "",
    }));

    setError("");
  };

  /*
   * =====================================================
   * SUBMIT
   * =====================================================
   */

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");

    const firstName = form.firstName.trim();
    const lastName = form.lastName.trim();
    const email = form.email.trim();
    const phone = form.phone.trim();

    const district = form.district.trim();
    const parentLocation = form.parentLocation.trim();

    const area = form.area.trim();

    const addressLine = form.addressLine.trim();

    const postalCode = form.postalCode.trim();

    /*
     * Basic required fields.
     */

    if (
      !firstName ||
      !lastName ||
      !email ||
      !phone ||
      !district ||
      !parentLocation ||
      !form.parentLocationType ||
      !addressLine
    ) {
      setError("Please fill in all required fields.");

      return;
    }

    /*
     * Basic email validation.
     */

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");

      return;
    }

    /*
     * UPAZILA requires Area.
     */

    if (form.parentLocationType === "UPAZILA" && !area) {
      setError("Please select an area.");

      return;
    }

    /*
     * THANA must not send Area.
     */

    if (form.parentLocationType === "THANA" && area) {
      setError("Area is not applicable for a Thana address.");

      return;
    }

    try {
      const payload: CreateAddressPayload = {
        firstName,
        lastName,
        email,
        phone,

        district,

        parentLocation,

        ...(form.parentLocationType === "UPAZILA" && area
          ? {
              area,
            }
          : {}),

        addressLine,

        postalCode: postalCode || undefined,

        label: form.label,

        isDefault: form.isDefault,
      };

      await onSubmit(payload);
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
          <h2 className="text-lg font-semibold text-[var(--color-text)]">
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
                text-[var(--color-text)]
                outline-none
                transition-colors
                placeholder:text-[#A0ACA4]
                focus:border-[var(--color-primary)]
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
                text-[var(--color-text)]
                outline-none
                transition-colors
                placeholder:text-[#A0ACA4]
                focus:border-[var(--color-primary)]
                disabled:bg-[#F3F6F4]
              "
            />
          </div>
        </div>

        {/* EMAIL */}

        <div>
          <label htmlFor="email" className="text-sm font-medium text-[#334139]">
            Email Address
          </label>

          <input
            id="email"
            type="email"
            value={form.email}
            onChange={(event) => updateField("email", event.target.value)}
            disabled={isSubmitting}
            placeholder="you@example.com"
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
              text-[var(--color-text)]
              outline-none
              transition-colors
              placeholder:text-[#A0ACA4]
              focus:border-[var(--color-primary)]
              disabled:bg-[#F3F6F4]
            "
          />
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
              text-[var(--color-text)]
              outline-none
              transition-colors
              placeholder:text-[#A0ACA4]
              focus:border-[var(--color-primary)]
              disabled:bg-[#F3F6F4]
            "
          />
        </div>

        {/* DISTRICT */}

        <div>
          <label htmlFor="district" className="text-sm font-medium text-[#334139]">
            District
          </label>

          <select
            id="district"
            value={form.district}
            onChange={handleDistrictChange}
            disabled={isSubmitting || isDistrictsLoading}
            className="
              mt-2
              h-11
              w-full
              cursor-pointer
              rounded-xl
              border
              border-[#D4DCD6]
              bg-white
              px-3.5
              text-sm
              text-[var(--color-text)]
              outline-none
              transition-colors
              focus:border-[var(--color-primary)]
              disabled:cursor-not-allowed
              disabled:bg-[#F3F6F4]
            "
          >
            <option value="">
              {isDistrictsLoading ? "Loading districts..." : "Select district"}
            </option>

            {districts.map((district: { _id: string; name: string }) => (
              <option key={district._id} value={district._id}>
                {district.name}
              </option>
            ))}
          </select>
        </div>

        {/* LOCATION */}

        <div>
          <label htmlFor="parentLocation" className="text-sm font-medium text-[#334139]">
            Location
          </label>

          <select
            id="parentLocation"
            value={form.parentLocation}
            onChange={handleParentLocationChange}
            disabled={isSubmitting || !form.district || isDistrictLocationsLoading}
            className="
              mt-2
              h-11
              w-full
              cursor-pointer
              rounded-xl
              border
              border-[#D4DCD6]
              bg-white
              px-3.5
              text-sm
              text-[var(--color-text)]
              outline-none
              transition-colors
              focus:border-[var(--color-primary)]
              disabled:cursor-not-allowed
              disabled:bg-[#F3F6F4]
            "
          >
            <option value="">
              {!form.district
                ? "Select district first"
                : isDistrictLocationsLoading
                  ? "Loading locations..."
                  : "Select location"}
            </option>

            {locations.map((location) => (
              <option key={location._id} value={location._id}>
                {location.name} ({getLocationLabel(location.type)})
              </option>
            ))}
          </select>

          {selectedLocation && (
            <p className="mt-1.5 text-xs text-[#7A8A80]">
              Selected as {getLocationLabel(selectedLocation.type)}
            </p>
          )}
        </div>

        {/* AREA — UPAZILA ONLY */}

        {form.parentLocationType === "UPAZILA" && (
          <div>
            <label htmlFor="area" className="text-sm font-medium text-[#334139]">
              Area
            </label>

            <select
              id="area"
              value={form.area}
              onChange={(event) => updateField("area", event.target.value)}
              disabled={isSubmitting || !form.parentLocation || isAreasLoading}
              className="
                mt-2
                h-11
                w-full
                cursor-pointer
                rounded-xl
                border
                border-[#D4DCD6]
                bg-white
                px-3.5
                text-sm
                text-[var(--color-text)]
                outline-none
                transition-colors
                focus:border-[var(--color-primary)]
                disabled:cursor-not-allowed
                disabled:bg-[#F3F6F4]
              "
            >
              <option value="">{isAreasLoading ? "Loading areas..." : "Select area"}</option>

              {areas.map((area) => (
                <option key={area._id} value={area._id}>
                  {area.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* THANA INFO */}

        {form.parentLocationType === "THANA" && (
          <div className="rounded-xl bg-[#F7F9F7] px-4 py-3">
            <p className="text-xs leading-5 text-[#6F8075]">
              Area selection is not required for a Thana address. Please provide your detailed
              locality in the full address below.
            </p>
          </div>
        )}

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
              text-[var(--color-text)]
              outline-none
              transition-colors
              placeholder:text-[#A0ACA4]
              focus:border-[var(--color-primary)]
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
              text-[var(--color-text)]
              outline-none
              transition-colors
              placeholder:text-[#A0ACA4]
              focus:border-[var(--color-primary)]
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
                        ? "border-[var(--color-primary)] bg-[#E8F1EC] text-[var(--color-primary)]"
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
            className="mt-0.5 h-4 w-4 cursor-pointer accent-[var(--color-primary)]"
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
              bg-[var(--color-button)]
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
