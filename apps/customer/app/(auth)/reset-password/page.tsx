import { Suspense } from "react";
import ResetPasswordForm from "@/features/auth/components/ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <main className="min-h-screen bg-[var(--color-background)] px-6 py-16">
      <div className="mx-auto flex min-h-[70vh] max-w-md items-center justify-center">
        <div className="w-full rounded-3xl border border-stone-200 bg-white p-8 shadow-sm md:p-10">
          <div className="mb-8">
            <p className="mb-2 text-sm font-semibold text-[#a17c52]">Niirola Account</p>

            <h1 className="text-3xl font-bold tracking-tight text-stone-900">
              Reset your password
            </h1>

            <p className="mt-3 text-sm leading-6 text-stone-500">
              Choose a new password for your Niirola account.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="py-8 text-center text-sm text-stone-500">Loading reset form...</div>
            }
          >
            <ResetPasswordForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
