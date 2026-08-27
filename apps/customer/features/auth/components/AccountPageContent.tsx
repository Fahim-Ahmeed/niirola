"use client";

import { CheckCircle2, Mail, ShieldCheck, User } from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function AccountPageContent() {
  const { user } = useAuth();

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="space-y-6">
        {/* ==========================================
            HEADER
            ========================================== */}

        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F1EC] text-[#2F6B4F]">
              <User size={20} strokeWidth={1.8} />
            </div>

            <div>
              <h1 className="text-2xl font-semibold text-[#1F2923] sm:text-3xl">My Account</h1>

              <p className="mt-1 text-sm text-[#7A8A80]">
                Manage your account information and security.
              </p>
            </div>
          </div>
        </div>

        {/* ==========================================
            ACCOUNT INFORMATION
            ========================================== */}

        <section className="overflow-hidden rounded-2xl border border-[#E8ECE8] bg-white">
          {/* Section Header */}

          <div className="border-b border-[#E8ECE8] px-5 py-5 sm:px-6">
            <h2 className="text-lg font-semibold text-[#1F2923]">Account Information</h2>

            <p className="mt-1 text-sm text-[#7A8A80]">Your basic account information.</p>
          </div>

          {/* Information */}

          <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
            {/* Name */}

            <div className="rounded-xl bg-[#F8FBF9] p-4">
              <div className="flex items-center gap-2">
                <User size={16} strokeWidth={1.8} className="text-[#2F6B4F]" />

                <p className="text-xs font-medium uppercase tracking-wide text-[#6F8075]">Name</p>
              </div>

              <p className="mt-2 font-medium text-[#1F2923]">{user?.name || "—"}</p>
            </div>

            {/* Email */}

            <div className="rounded-xl bg-[#F8FBF9] p-4">
              <div className="flex items-center gap-2">
                <Mail size={16} strokeWidth={1.8} className="text-[#2F6B4F]" />

                <p className="text-xs font-medium uppercase tracking-wide text-[#6F8075]">Email</p>
              </div>

              <p className="mt-2 break-all font-medium text-[#1F2923]">{user?.email || "—"}</p>
            </div>

            {/* Role */}

            <div className="rounded-xl bg-[#F8FBF9] p-4">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} strokeWidth={1.8} className="text-[#2F6B4F]" />

                <p className="text-xs font-medium uppercase tracking-wide text-[#6F8075]">Role</p>
              </div>

              <p className="mt-2 font-medium capitalize text-[#1F2923]">{user?.role || "—"}</p>
            </div>
          </div>
        </section>

        {/* ==========================================
            EMAIL VERIFICATION
            ========================================== */}

        <section className="overflow-hidden rounded-2xl border border-[#E8ECE8] bg-white">
          {/* Section Header */}

          <div className="border-b border-[#E8ECE8] px-5 py-5 sm:px-6">
            <h2 className="text-lg font-semibold text-[#1F2923]">Email Verification</h2>

            <p className="mt-1 text-sm text-[#7A8A80]">Your email verification status.</p>
          </div>

          {/* Verification Status */}

          <div className="p-5 sm:p-6">
            <div
              className={`flex items-start gap-3 rounded-xl p-4 ${
                user?.isEmailVerified ? "bg-[#E8F1EC]" : "bg-[#FDF0EF]"
              }`}
            >
              {user?.isEmailVerified ? (
                <CheckCircle2
                  size={20}
                  strokeWidth={1.8}
                  className="mt-0.5 shrink-0 text-[#2F6B4F]"
                />
              ) : (
                <ShieldCheck
                  size={20}
                  strokeWidth={1.8}
                  className="mt-0.5 shrink-0 text-[#B44A43]"
                />
              )}

              <div>
                <p
                  className={`text-sm font-semibold ${
                    user?.isEmailVerified ? "text-[#2F6B4F]" : "text-[#B44A43]"
                  }`}
                >
                  {user?.isEmailVerified ? "Email verified" : "Email not verified"}
                </p>

                <p className="mt-1 text-sm text-[#6F8075]">
                  {user?.isEmailVerified
                    ? "Your email address has been successfully verified."
                    : "Please verify your email address to secure your account."}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
