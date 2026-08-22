"use client";

import { useAuth } from "../context/AuthContext";

export default function AccountPageContent() {
  const { user } = useAuth();

  return (
    <main className="min-h-screen bg-[#FCFCFA] px-4 py-10 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-4xl">
        {/* Account Card */}
        <div className="overflow-hidden rounded-3xl border border-[#E8ECE8] bg-white shadow-sm">
          {/* Header */}
          <div className="border-b border-[#E8ECE8] px-6 py-6 sm:px-8">
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-[#6F8075]">
              My Account
            </p>

            <h1 className="text-2xl font-semibold leading-tight text-[#1F2923] sm:text-3xl">
              Welcome, {user?.name}
            </h1>

            <p className="mt-2 text-sm text-[#6F8075]">
              Manage your account information and details.
            </p>
          </div>

          {/* Account Information */}
          <div className="px-6 py-6 sm:px-8 sm:py-8">
            <div className="grid gap-6 sm:grid-cols-2">
              {/* Name */}
              <div className="rounded-xl bg-[#F7F8F5] p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-[#6F8075]">Name</p>

                <p className="mt-1 font-medium text-[#1F2923]">{user?.name}</p>
              </div>

              {/* Email */}
              <div className="rounded-xl bg-[#F7F8F5] p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-[#6F8075]">Email</p>

                <p className="mt-1 break-all font-medium text-[#1F2923]">{user?.email}</p>
              </div>

              {/* Role */}
              <div className="rounded-xl bg-[#F7F8F5] p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-[#6F8075]">Role</p>

                <p className="mt-1 font-medium capitalize text-[#1F2923]">{user?.role}</p>
              </div>

              {/* Email Verification */}
              <div className="rounded-xl bg-[#F7F8F5] p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-[#6F8075]">
                  Email Verification
                </p>

                <p
                  className={`mt-1 font-medium ${
                    user?.isEmailVerified ? "text-[#2E7D32]" : "text-[#D32F2F]"
                  }`}
                >
                  {user?.isEmailVerified ? "Verified" : "Not verified"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
