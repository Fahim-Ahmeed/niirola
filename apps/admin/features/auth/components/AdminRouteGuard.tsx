'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';

import { useAdminAuth } from '../context/AdminAuthContext';

interface AdminRouteGuardProps {
  children: React.ReactNode;
}

export default function AdminRouteGuard({ children }: AdminRouteGuardProps) {
  const router = useRouter();
  const pathname = usePathname();

  const { isLoading, isAuthenticated, isAdmin } = useAdminAuth();

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (!isAuthenticated || !isAdmin) {
      const loginUrl = `/login?redirect=${encodeURIComponent(pathname)}`;

      router.replace(loginUrl);
    }
  }, [isLoading, isAuthenticated, isAdmin, pathname, router]);

  /*
   * ------------------------------------------------------------
   * AUTH CHECKING
   * ------------------------------------------------------------
   */

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F9F7]">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#E8F1EC] border-t-[#1F5C45]" />

          <p className="mt-4 text-sm font-medium text-[#6F8075]">Checking authentication...</p>
        </div>
      </div>
    );
  }

  /*
   * ------------------------------------------------------------
   * UNAUTHORIZED
   * ------------------------------------------------------------
   */

  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  /*
   * ------------------------------------------------------------
   * AUTHORIZED
   * ------------------------------------------------------------
   */

  return <>{children}</>;
}
