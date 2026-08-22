"use client";

import { ReactNode } from "react";
import { AuthProvider } from "./AuthContext";

type AuthProviderWrapperProps = {
  children: ReactNode;
};

export default function AuthProviderWrapper({ children }: AuthProviderWrapperProps) {
  return <AuthProvider>{children}</AuthProvider>;
}
