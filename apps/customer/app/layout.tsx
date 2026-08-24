import type { Metadata } from "next";

import GoogleAuthProvider from "@/features/auth/components/GoogleAuthProvider";
import AuthProviderWrapper from "@/features/auth/context/AuthProviderWrapper";
import ReduxProvider from "@/providers/ReduxProvider";

import "./globals.css";

export const metadata: Metadata = {
  title: "Niirola",
  description: "Professional Cosmetics E-commerce Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <ReduxProvider>
          <GoogleAuthProvider>
            <AuthProviderWrapper>{children}</AuthProviderWrapper>
          </GoogleAuthProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
