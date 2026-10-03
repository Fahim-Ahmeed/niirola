"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import { useRouter } from "next/navigation";

import { toast } from "sonner";

import type { AuthUser, LoginPayload } from "../types/auth.types";

import { getCurrentUser, googleLogin, loginUser, logoutUser } from "../services/auth.service";

type AuthContextType = {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  login: (payload: LoginPayload) => Promise<void>;

  googleLogin: (credential: string) => Promise<void>;

  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter();

  const [user, setUser] = useState<AuthUser | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  /*
   * =====================================================
   * LOAD CURRENT USER
   * =====================================================
   *
   * The backend determines whether the customer is
   * authenticated through the customerAccessToken cookie.
   *
   * The RTK Query baseApi handles automatic access-token
   * refresh for API requests.
   * =====================================================
   */

  useEffect(() => {
    const loadCurrentUser = async () => {
      try {
        const response = await getCurrentUser();

        setUser(response.data.user);
      } catch {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadCurrentUser();
  }, []);

  /*
   * =====================================================
   * SESSION EXPIRED
   * =====================================================
   *
   * baseApi dispatches "auth:session-expired" when:
   *
   * 1. Access token is expired
   * 2. Refresh request is attempted
   * 3. Refresh token is invalid / expired / revoked
   *
   * At that point the session cannot be recovered.
   * =====================================================
   */

  useEffect(() => {
    const handleSessionExpired = () => {
      setUser(null);

      toast.error("Your session has expired. Please log in again.");

      const currentPath = `${window.location.pathname}${window.location.search}`;

      if (
        currentPath === "/login" ||
        currentPath.startsWith("/login?") ||
        currentPath === "/register" ||
        currentPath.startsWith("/register?")
      ) {
        router.push("/login");
        return;
      }

      const redirectPath = encodeURIComponent(currentPath);

      router.push(`/login?redirect=${redirectPath}`);
    };

    window.addEventListener("auth:session-expired", handleSessionExpired);

    return () => {
      window.removeEventListener("auth:session-expired", handleSessionExpired);
    };
  }, [router]);

  /*
   * =====================================================
   * EMAIL / PASSWORD LOGIN
   * =====================================================
   */

  const login = async (payload: LoginPayload): Promise<void> => {
    const response = await loginUser(payload);

    setUser(response.data.user);

    toast.success("Login successful.");
  };

  /*
   * =====================================================
   * GOOGLE LOGIN
   * =====================================================
   */

  const loginWithGoogle = async (credential: string): Promise<void> => {
    const response = await googleLogin(credential);

    setUser(response.data.user);

    toast.success("Login successful.");
  };

  /*
   * =====================================================
   * LOGOUT
   * =====================================================
   */

  const logout = async (): Promise<void> => {
    await logoutUser();

    setUser(null);

    toast.success("Logged out successfully.");
  };

  /*
   * =====================================================
   * CONTEXT VALUE
   * =====================================================
   */

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: Boolean(user),

    login,

    googleLogin: loginWithGoogle,

    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/*
 * =====================================================
 * useAuth
 * =====================================================
 *
 * Named export is intentional.
 *
 * Components should import it as:
 *
 * import { useAuth } from "../context/AuthContext";
 *
 * =====================================================
 */

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
