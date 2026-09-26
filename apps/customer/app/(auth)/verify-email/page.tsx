import { Suspense } from "react";
import VerifyEmailClient from "./verifyEmailClient";

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[var(--color-background)] px-4">
          <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-stone-100">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-stone-300 border-t-stone-900" />
            </div>

            <h1 className="text-2xl font-semibold text-stone-900">Email Verification</h1>

            <p className="mt-3 text-sm text-stone-500">Loading verification...</p>
          </div>
        </main>
      }
    >
      <VerifyEmailClient />
    </Suspense>
  );
}
