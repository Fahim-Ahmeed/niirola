"use client";

import { ReactNode } from "react";
import { GoogleOAuthProvider } from "@react-oauth/google";

type GoogleAuthProviderProps = {
  children: ReactNode;
};

export default function GoogleAuthProvider({ children }: GoogleAuthProviderProps) {
  console.log("GoogleAuthProvider rendered");

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  if (!clientId) {
    throw new Error("NEXT_PUBLIC_GOOGLE_CLIENT_ID is not configured");
  }

  return <GoogleOAuthProvider clientId={clientId}>{children}</GoogleOAuthProvider>;
}
