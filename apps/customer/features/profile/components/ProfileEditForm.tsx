"use client";

import { FormEvent, useState } from "react";
import { Loader2 } from "lucide-react";

import { useUserProfile } from "../hooks/useUserProfile";

interface ProfileEditFormProps {
  initialName: string;
  initialEmail: string;
  authProvider: "local" | "google";
}

export default function ProfileEditForm({
  initialName,
  initialEmail,
  authProvider,
}: ProfileEditFormProps) {
  const { updateProfile, isUpdatingProfile } = useUserProfile();

  const [name, setName] = useState(initialName);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedName = name.trim();

    if (trimmedName.length < 2) {
      setErrorMessage("Name must be at least 2 characters.");
      return;
    }

    if (trimmedName.length > 100) {
      setErrorMessage("Name cannot exceed 100 characters.");
      return;
    }

    try {
      await updateProfile({
        name: trimmedName,
      }).unwrap();

      setSuccessMessage("Profile updated successfully.");
    } catch (error) {
      console.error("PROFILE UPDATE ERROR:", error);

      setErrorMessage("Unable to update your profile. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Name */}
      <div>
        <label htmlFor="profile-name" className="mb-2 block text-sm font-medium">
          Full Name
        </label>

        <input
          id="profile-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={isUpdatingProfile}
          autoComplete="name"
          maxLength={100}
          className="w-full rounded-lg border px-4 py-3 outline-none focus:ring-2"
          placeholder="Enter your name"
        />
      </div>

      {/* Email */}
      <div>
        <label htmlFor="profile-email" className="mb-2 block text-sm font-medium">
          Email
        </label>

        <input
          id="profile-email"
          type="email"
          value={initialEmail}
          disabled
          autoComplete="email"
          className="w-full cursor-not-allowed rounded-lg border bg-gray-100 px-4 py-3 text-gray-500"
        />
      </div>

      {/* Authentication Provider */}
      <div>
        <label htmlFor="profile-auth-provider" className="mb-2 block text-sm font-medium">
          Sign-in Method
        </label>

        <input
          id="profile-auth-provider"
          type="text"
          value={authProvider === "google" ? "Google" : "Email & Password"}
          disabled
          className="w-full cursor-not-allowed rounded-lg border bg-gray-100 px-4 py-3 text-gray-500"
        />
      </div>

      {/* Error */}
      {errorMessage && <p className="text-sm text-red-600">{errorMessage}</p>}

      {/* Success */}
      {successMessage && <p className="text-sm text-green-600">{successMessage}</p>}

      {/* Submit */}
      <button
        type="submit"
        disabled={isUpdatingProfile}
        className="inline-flex items-center justify-center rounded-lg px-5 py-3 font-medium disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isUpdatingProfile ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : (
          "Save Changes"
        )}
      </button>
    </form>
  );
}
