import type { AdminDashboardResponse } from '../types/dashboard.types';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error('NEXT_PUBLIC_API_URL is not configured');
}

/*
 * ============================================================
 * GET ADMIN DASHBOARD
 * ============================================================
 */

export const getAdminDashboard = async (): Promise<AdminDashboardResponse> => {
  const response = await fetch(`${API_URL}/admin/dashboard`, {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || 'Failed to fetch admin dashboard');
  }

  return result;
};
