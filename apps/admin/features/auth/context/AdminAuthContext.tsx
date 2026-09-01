'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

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
      } catch {
        if (mounted) {
          setUser(null);
        }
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
  }, []);

  // --------------------------------
  // Admin Login
  // --------------------------------

  const login = async (payload: LoginPayload) => {
    const response = await loginUser(payload);

    const loggedInUser = response.data.user;

    if (loggedInUser.role !== 'admin') {
      throw new Error('Access denied. Admin account required.');
    }

    setUser(loggedInUser);
  };

  // --------------------------------
  // Logout
  // --------------------------------

  const logout = async () => {
    await logoutUser();

    setUser(null);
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
