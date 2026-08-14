"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { AuthUser, LoginPayload } from "../types/auth.types";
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
  const [user, setUser] = useState<AuthUser | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  // --------------------------------
  // Load current user
  // --------------------------------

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

  // --------------------------------
  // Login
  // --------------------------------

  const login = async (payload: LoginPayload) => {
    const response = await loginUser(payload);
    setUser(response.data.user);
  };
  const loginWithGoogle = async (credential: string) => {
    const response = await googleLogin(credential);

    setUser(response.data.user);
  };

  // --------------------------------
  // Logout
  // --------------------------------

  const logout = async () => {
    await logoutUser();

    setUser(null);
  };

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

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
