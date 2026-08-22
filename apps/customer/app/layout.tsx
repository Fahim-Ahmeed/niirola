import type { Metadata } from "next";
import GoogleAuthProvider from "@/features/auth/components/GoogleAuthProvider";
import "./globals.css";
import ReduxProvider from "@/providers/ReduxProvider";
import AuthProviderWrapper from "@/features/auth/context/AuthProviderWrapper";
import Navbar from "@/components/navigation/Navbar";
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
    <html lang="en">
      <body>
        <ReduxProvider>
          <GoogleAuthProvider>
            <AuthProviderWrapper>
              <Navbar />
              {children}
            </AuthProviderWrapper>
          </GoogleAuthProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
