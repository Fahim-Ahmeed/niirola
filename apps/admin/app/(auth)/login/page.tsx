import AdminLoginForm from '@/features/auth/components/AdminLoginForm';
import { Suspense } from 'react';
export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F8F5] px-4 py-8">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#1F5C45] text-lg font-bold text-white">
            N
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#164536]">Niirola Admin</h1>

          <p className="mt-2 text-sm text-[#6F8075]">Sign in to manage your store</p>
        </div>

        <div className="rounded-2xl border border-[#E1E7E2] bg-white p-6 shadow-sm sm:p-8">
          <Suspense fallback={null}>
            <AdminLoginForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
