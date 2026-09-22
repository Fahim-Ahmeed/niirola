import type { Metadata } from "next";

import GoogleAuthProvider from "@/features/auth/components/GoogleAuthProvider";
import AuthProviderWrapper from "@/features/auth/context/AuthProviderWrapper";
import ToastProvider from "@/components/ui/toast/ToastProvider";
import ReduxProvider from "@/providers/ReduxProvider";
import ModalProvider from "@/components/ui/modal/ModalProvider";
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
