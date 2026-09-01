import type { Metadata } from 'next';
import { Suspense } from 'react';

import ResetPasswordForm from '@/features/auth/components/ResetPasswordForm';

export const metadata: Metadata = {
  title: 'Reset Password',
  description: 'Set a new Niirola Admin password',
};

function ResetPasswordFallback() {
  return (
    <div className="space-y-5">
      <div className="h-12 animate-pulse rounded-lg bg-[#F5F7F5]" />

      <div className="h-12 animate-pulse rounded-lg bg-[#F5F7F5]" />

      <div className="h-12 animate-pulse rounded-lg bg-[#E8F1EC]" />
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F8F5] px-4 py-8">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#1F5C45] text-lg font-bold text-white">
            N
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#164536]">Create new password</h1>

          <p className="mt-2 text-sm text-[#6F8075]">
            Choose a strong password for your admin account.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E1E7E2] bg-white p-6 shadow-sm sm:p-8">
          <Suspense fallback={<ResetPasswordFallback />}>
            <ResetPasswordForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
