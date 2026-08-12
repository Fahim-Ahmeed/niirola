import type { Metadata } from "next";
import "./globals.css";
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
        <AuthProviderWrapper>
          <Navbar />
          {children}
        </AuthProviderWrapper>
      </body>
    </html>
  );
}
