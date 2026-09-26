import type { Metadata } from "next";

import GoogleAuthProvider from "@/features/auth/components/GoogleAuthProvider";
import AuthProviderWrapper from "@/features/auth/context/AuthProviderWrapper";
import ToastProvider from "@/components/ui/toast/ToastProvider";
import ReduxProvider from "@/providers/ReduxProvider";
import ModalProvider from "@/components/ui/modal/ModalProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Niroola",
  description: "Professional Cosmetics E-commerce Platform",
};

interface StorefrontSettingsResponse {
  success: boolean;
  data?: {
    theme?: {
      primaryColor?: string;
      secondaryColor?: string;
      accentColor?: string;
      backgroundColor?: string;
      textColor?: string;
      buttonColor?: string;
    };
  };
}

const defaultTheme = {
  primaryColor: "#E86A17",
  secondaryColor: "#121212",
  accentColor: "#F4E2D8",
  backgroundColor: "#FAFAFA",
  textColor: "#222222",
  buttonColor: "#E86A17",
};

async function getStorefrontTheme() {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!apiUrl) {
      return defaultTheme;
    }

    const response = await fetch(`${apiUrl}/storefront-settings`, {
      cache: "no-store",
    });

    if (!response.ok) {
      return defaultTheme;
    }

    const result = (await response.json()) as StorefrontSettingsResponse;

    return {
      primaryColor: result.data?.theme?.primaryColor ?? defaultTheme.primaryColor,

      secondaryColor: result.data?.theme?.secondaryColor ?? defaultTheme.secondaryColor,

      accentColor: result.data?.theme?.accentColor ?? defaultTheme.accentColor,

      backgroundColor: result.data?.theme?.backgroundColor ?? defaultTheme.backgroundColor,

      textColor: result.data?.theme?.textColor ?? defaultTheme.textColor,

      buttonColor: result.data?.theme?.buttonColor ?? defaultTheme.buttonColor,
    };
  } catch {
    return defaultTheme;
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const theme = await getStorefrontTheme();

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body
        style={
          {
            "--color-primary": theme.primaryColor,
            "--color-secondary": theme.secondaryColor,
            "--color-accent": theme.accentColor,
            "--color-background": theme.backgroundColor,
            "--color-text": theme.textColor,
            "--color-button": theme.buttonColor,
            "--color-primary-hover": "#C85000",
          } as React.CSSProperties
        }
      >
        <ToastProvider />

        <ModalProvider>
          <ReduxProvider>
            <GoogleAuthProvider>
              <AuthProviderWrapper>{children}</AuthProviderWrapper>
            </GoogleAuthProvider>
          </ReduxProvider>
        </ModalProvider>
      </body>
    </html>
  );
}
