'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { useRouter } from 'next/navigation';

import { toast } from 'sonner';

import { getCurrentUser, loginUser, logoutUser } from '../services/auth.service';

import type { AuthUser, LoginPayload } from '../types/auth.types';

type AdminAuthContextType = {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
};

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

type AdminAuthProviderProps = {
  children: ReactNode;
};

export function AdminAuthProvider({ children }: AdminAuthProviderProps) {
  const router = useRouter();

  const [user, setUser] = useState<AuthUser | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  // --------------------------------
  // Load current user
  // --------------------------------

  useEffect(() => {
    let mounted = true;

    const loadCurrentUser = async () => {
      try {
        const response = await getCurrentUser();

        if (!mounted) return;

        const currentUser = response.data.user;

        if (currentUser.role !== 'admin') {
          setUser(null);
          return;
        }

        setUser(currentUser);
      } catch (error) {
        if (!mounted) return;

        setUser(null);

        const message =
          error instanceof Error ? error.message : 'Your session has expired. Please log in again.';

        toast.error(message);

        router.replace('/login');
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    loadCurrentUser();

    return () => {
      mounted = false;
    };
  }, [router]);

  // --------------------------------
  // Handle expired admin session
  // --------------------------------

  useEffect(() => {
    const handleSessionExpired = () => {
      setUser(null);

      toast.error('Your session has expired. Please log in again.');

      router.replace('/login');
    };

    window.addEventListener('auth:admin-session-expired', handleSessionExpired);

    return () => {
      window.removeEventListener('auth:admin-session-expired', handleSessionExpired);
    };
  }, [router]);

  // --------------------------------
  // Admin Login
  // --------------------------------

  const login = async (payload: LoginPayload): Promise<void> => {
    const response = await loginUser(payload);

    const loggedInUser = response.data.user;

    if (loggedInUser.role !== 'admin') {
      throw new Error('Access denied. Admin account required.');
    }

    setUser(loggedInUser);

    toast.success('Login successful.');
  };

  // --------------------------------
  // Logout
  // --------------------------------

  const logout = async (): Promise<void> => {
    await logoutUser();

    setUser(null);

    toast.success('Logged out successfully.');
  };

  const value: AdminAuthContextType = {
    user,
    isLoading,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    login,
    logout,
  };

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);

  if (!context) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  }

  return context;
}
