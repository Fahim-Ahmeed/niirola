"use client";

import ProfileEditForm from "../components/ProfileEditForm";
import { useUserProfile } from "../hooks/useUserProfile";

export default function ProfileEditPageContent() {
  const { user, isLoading, isError } = useUserProfile();

  if (isLoading) {
    return (
      <div className="rounded-2xl border bg-white p-6">
        <div className="h-8 w-48 animate-pulse rounded bg-gray-100" />
        <div className="mt-6 h-12 animate-pulse rounded bg-gray-100" />
        <div className="mt-4 h-12 animate-pulse rounded bg-gray-100" />
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="rounded-2xl border bg-white p-6 text-center">
        <h2 className="text-lg font-semibold">Unable to load your profile</h2>

        <p className="mt-2 text-sm text-gray-500">Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Edit Profile</h1>

        <p className="mt-1 text-sm text-gray-500">Update your personal information.</p>
      </div>

      <div className="rounded-2xl border bg-white p-6">
        <ProfileEditForm
          initialName={user.name}
          initialEmail={user.email}
          authProvider={user.authProvider}
        />
      </div>
    </div>
  );
}
