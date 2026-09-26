"use client";

import { FormEvent, useState } from "react";
import { X } from "lucide-react";

import {
  useGetAllDistrictsQuery,
  useGetAreasQuery,
  useGetDistrictLocationsQuery,
} from "@/features/location/api/locationApi";

import type {
  Address,
  AddressLabel,
  CreateAddressPayload,
  UpdateAddressPayload,
} from "@/features/address/types/address.types";

interface AddressFormProps {
  onSubmit: (data: CreateAddressPayload | UpdateAddressPayload) => Promise<void>;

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
  area: "",

  addressLine: "",
  postalCode: "",

  label: "Home",

  isDefault: false,
};

function getInitialForm(editingAddress?: Address | null): FormState {
  if (!editingAddress) {
    return initialForm;
  }

  return {
    firstName: editingAddress.firstName,
    lastName: editingAddress.lastName,
    email: editingAddress.email,
    phone: editingAddress.phone,

    district: editingAddress.district,
    parentLocation: editingAddress.parentLocation,
    area: editingAddress.parentLocationType === "UPAZILA" ? (editingAddress.area ?? "") : "",

    addressLine: editingAddress.addressLine,
    postalCode: editingAddress.postalCode ?? "",

    label: editingAddress.label,

    isDefault: editingAddress.isDefault,
  };
}
/*
 * ==========================================
 * ADDRESS FORM WRAPPER
 * ==========================================
 */

export default function AddressForm(props: AddressFormProps) {
  const { editingAddress = null } = props;

  return <AddressFormContent key={editingAddress?._id ?? "new-address"} {...props} />;
}

/*
 * ==========================================
 * ADDRESS FORM CONTENT
 * ==========================================
 */

function AddressFormContent({
  onSubmit,
  onCancel,
  isSubmitting = false,
  editingAddress = null,
}: AddressFormProps) {
  const [form, setForm] = useState<FormState>(() => getInitialForm(editingAddress));

  const [error, setError] = useState("");

  /*
   * ==========================================
   * LOCATION QUERIES
   * ==========================================
   */

  const {
    data: districtsResponse,
    isLoading: isDistrictsLoading,
    isError: isDistrictsError,
  } = useGetAllDistrictsQuery();

  const {
    data: districtLocationsResponse,
    isLoading: isDistrictLocationsLoading,
    isError: isDistrictLocationsError,
  } = useGetDistrictLocationsQuery(form.district, {
    skip: !form.district,
  });

  const districts = districtsResponse?.data ?? [];

  const upazilas = districtLocationsResponse?.data?.upazilas ?? [];

  const thanas = districtLocationsResponse?.data?.thanas ?? [];

  const locations = [
    ...upazilas.map((location) => ({
      ...location,
      type: "UPAZILA" as const,
    })),

    ...thanas.map((location) => ({
      ...location,
      type: "THANA" as const,
    })),
  ].sort((a, b) => a.name.localeCompare(b.name));

  const selectedLocation = locations.find((location) => location._id === form.parentLocation);

  const selectedLocationType = selectedLocation?.type ?? "";

  /*
   * ==========================================
   * AREAS
   * ==========================================
   */

  const {
    data: areasResponse,
    isLoading: isAreasLoading,
    isError: isAreasError,
  } = useGetAreasQuery(form.parentLocation, {
    skip: !form.parentLocation || selectedLocationType !== "UPAZILA",
  });

  const areas = areasResponse?.data ?? [];

  /*
   * ==========================================
   * DEFAULT ADDRESS STATE
   * ==========================================
   *
   * Existing default addresses cannot be
   * changed to non-default through the normal
   * address edit flow.
   *
   * Default switching is handled separately
   * through PATCH /addresses/:id/default.
   */

  const isEditingDefaultAddress = Boolean(editingAddress?.isDefault);

  /*
   * ==========================================
   * UPDATE FIELD
   * ==========================================
   */

  const updateField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setError("");
  };

  /*
   * ==========================================
   * LOCATION CHANGE HANDLERS
   * ==========================================
   */

  const handleDistrictChange = (districtId: string) => {
    setForm((current) => ({
      ...current,
      district: districtId,
      parentLocation: "",
      area: "",
    }));

    setError("");
  };

  const handleParentLocationChange = (parentLocationId: string) => {
    setForm((current) => ({
      ...current,
      parentLocation: parentLocationId,
      area: "",
    }));

    setError("");
  };

  /*
   * ==========================================
   * SUBMIT
   * ==========================================
   */

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");

    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.district ||
      !form.parentLocation ||
      !form.addressLine.trim()
    ) {
      setError("Please fill in all required fields.");

      return;
    }

    /*
     * UPAZILA requires Area.
     */

    if (selectedLocationType === "UPAZILA" && !form.area) {
      setError("Please select your area.");

      return;
    }

    try {
      /*
       * ==========================================
       * CREATE
       * ==========================================
       */

      if (!editingAddress) {
        const payload: CreateAddressPayload = {
          firstName: form.firstName.trim(),

          lastName: form.lastName.trim(),

          email: form.email.trim().toLowerCase(),

          phone: form.phone.trim(),

          district: form.district,

          parentLocation: form.parentLocation,

          ...(selectedLocationType === "UPAZILA"
            ? {
                area: form.area,
              }
            : {}),

          addressLine: form.addressLine.trim(),

          postalCode: form.postalCode.trim() || undefined,

          label: form.label,

          isDefault: form.isDefault,
        };

        await onSubmit(payload);

        return;
      }

      /*
       * ==========================================
       * UPDATE
       * ==========================================
       *
       * IMPORTANT:
       *
       * Do NOT send isDefault when the current
       * default state is unchanged.
       *
       * This prevents:
       *
       * DEFAULT_ADDRESS_REQUIRED
       *
       * when simply editing an existing address.
       */

      const payload: UpdateAddressPayload = {
        firstName: form.firstName.trim(),

        lastName: form.lastName.trim(),

        email: form.email.trim().toLowerCase(),

        phone: form.phone.trim(),

        district: form.district,

        parentLocation: form.parentLocation,

        ...(selectedLocationType === "UPAZILA"
          ? {
              area: form.area,
            }
          : {}),

        addressLine: form.addressLine.trim(),

        postalCode: form.postalCode.trim() || undefined,

        label: form.label,
      };

      /*
       * Only send isDefault when changing a
       * non-default address into the default one.
       *
       * Unsetting the current default is not
       * supported through this update flow.
       */

      if (!editingAddress.isDefault && form.isDefault) {
        payload.isDefault = true;
      }

      await onSubmit(payload);
    } catch (submitError) {
      console.error("Failed to save address:", submitError);

      setError("Unable to save address. Please try again.");
    }
  };

  /*
   * ==========================================
   * SELECT CLASS
   * ==========================================
   */

  const selectClassName = `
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
    focus:border-[var(--color-primary)]
    disabled:cursor-not-allowed
    disabled:bg-[#F3F6F4]
    disabled:text-[#9AA59E]
  `;

  const inputClassName = `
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
  `;

  /*
   * ==========================================
   * LOCATION ERROR
   * ==========================================
   */

  const locationError = isDistrictsError || isDistrictLocationsError || isAreasError;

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
              className={inputClassName}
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
              className={inputClassName}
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
            className={inputClassName}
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
            className={inputClassName}
          />
        </div>

        {/* LOCATION */}

        <div>
          <div className="mb-3">
            <p className="text-sm font-medium text-[#334139]">Delivery Location</p>

            <p className="mt-1 text-xs text-[#7A8A80]">
              Select your district and delivery location.
            </p>
          </div>

          <div className="space-y-4">
            {/* DISTRICT */}

            <div>
              <label htmlFor="district" className="text-sm font-medium text-[#334139]">
                District
              </label>

              <select
                id="district"
                value={form.district}
                onChange={(event) => handleDistrictChange(event.target.value)}
                disabled={isSubmitting || isDistrictsLoading}
                className={selectClassName}
              >
                <option value="">
                  {isDistrictsLoading ? "Loading districts..." : "Select district"}
                </option>

                {districts.map((district) => (
                  <option key={district._id} value={district._id}>
                    {district.name}
                  </option>
                ))}
              </select>
            </div>

            {/* LOCATION */}

            <div>
              <label htmlFor="parentLocation" className="text-sm font-medium text-[#334139]">
                Upazila / Thana
              </label>

              <select
                id="parentLocation"
                value={form.parentLocation}
                onChange={(event) => handleParentLocationChange(event.target.value)}
                disabled={isSubmitting || !form.district || isDistrictLocationsLoading}
                className={selectClassName}
              >
                <option value="">
                  {!form.district
                    ? "Select district first"
                    : isDistrictLocationsLoading
                      ? "Loading locations..."
                      : "Select upazila or thana"}
                </option>

                {locations.map((location) => (
                  <option key={location._id} value={location._id}>
                    {location.name} — {location.type === "UPAZILA" ? "Upazila" : "Thana"}
                  </option>
                ))}
              </select>
            </div>

            {/* AREA */}

            {selectedLocationType === "UPAZILA" && (
              <div>
                <label htmlFor="area" className="text-sm font-medium text-[#334139]">
                  Area
                </label>

                <select
                  id="area"
                  value={form.area}
                  onChange={(event) => updateField("area", event.target.value)}
                  disabled={isSubmitting || !form.parentLocation || isAreasLoading}
                  className={selectClassName}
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
          </div>

          {locationError && (
            <p className="mt-3 rounded-xl bg-[#FDF0EF] px-4 py-3 text-sm text-[#B44A43]">
              Unable to load location information. Please try again.
            </p>
          )}
        </div>

        {/* ADDRESS */}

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
            placeholder={
              selectedLocationType === "THANA"
                ? "Ward / Area name, road, house or holding no., landmark"
                : selectedLocationType === "UPAZILA"
                  ? "Village / Para, road, house or holding no., nearby landmark"
                  : "House, road, area, village, landmark, etc."
            }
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

          <p className="mt-1.5 text-xs leading-5 text-[#7A8A80]">
            {selectedLocationType === "THANA"
              ? "Include your ward or area name, road, house or holding number, and a nearby landmark such as a market, mosque, school, or hospital."
              : selectedLocationType === "UPAZILA"
                ? "Include your village or para, road, house or holding number, and a nearby landmark such as a market, mosque, school, or hospital."
                : "Include your detailed locality, road, house or holding number, and a nearby landmark."}
          </p>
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
            className={inputClassName}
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
                    disabled:cursor-not-allowed
                    disabled:opacity-50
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

        <label
          className={`flex items-start gap-3 ${
            isEditingDefaultAddress ? "cursor-not-allowed" : "cursor-pointer"
          }`}
        >
          <input
            type="checkbox"
            checked={form.isDefault}
            onChange={(event) => updateField("isDefault", event.target.checked)}
            disabled={isSubmitting || isEditingDefaultAddress}
            className="mt-0.5 h-4 w-4 cursor-pointer accent-[var(--color-primary)] disabled:cursor-not-allowed"
          />

          <span>
            <span className="block text-sm font-medium text-[#334139]">
              Make this my default address
            </span>

            <span className="mt-0.5 block text-xs text-[#7A8A80]">
              {isEditingDefaultAddress
                ? "This is your current default address. To change your default address, select another address."
                : "This address will be selected automatically next time."}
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
