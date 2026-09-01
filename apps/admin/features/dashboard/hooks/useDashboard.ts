'use client';

import { useCallback, useEffect, useState } from 'react';

import { getAdminDashboard } from '../services/dashboard.service';

import type { AdminDashboardData } from '../types/dashboard.types';

export function useDashboard() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    try {
      setError(null);

      const response = await getAdminDashboard();

      setData(response.data);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to load dashboard data.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      try {
        const response = await getAdminDashboard();

        if (cancelled) {
          return;
        }

        setData(response.data);
        setError(null);
      } catch (error) {
        if (cancelled) {
          return;
        }

        setError(error instanceof Error ? error.message : 'Unable to load dashboard data.');
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    data,
    isLoading,
    error,
    refetch: fetchDashboard,
  };
}
