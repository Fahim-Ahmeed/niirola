"use client";

import { useAuth } from "../context/AuthContext";

export default function AccountPageContent() {
  const { user } = useAuth();

  return (
    <main className="min-h-screen bg-stone-50 px-6 py-16">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-3xl border border-stone-200 bg-white p-8 shadow-sm">
          <p className="mb-2 text-sm text-stone-500">My Account</p>

          <h1 className="text-3xl font-bold text-stone-900">Welcome, {user?.name}</h1>

          <div className="mt-8 space-y-4">
            <div>
              <p className="text-xs text-stone-500">Name</p>
              <p className="font-medium text-stone-900">{user?.name}</p>
            </div>

            <div>
              <p className="text-xs text-stone-500">Email</p>
              <p className="font-medium text-stone-900">{user?.email}</p>
            </div>

            <div>
              <p className="text-xs text-stone-500">Role</p>
              <p className="font-medium capitalize text-stone-900">{user?.role}</p>
            </div>

            <div>
              <p className="text-xs text-stone-500">Email verification</p>

              <p className="font-medium text-stone-900">
                {user?.isEmailVerified ? "Verified" : "Not verified"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
