"use client";

import Footer from "@/components/navigation/Footer";
import Navbar from "@/components/navigation/Navbar";
import MiniCart from "@/features/cart/components/MiniCart";
import AnnouncementBar from "@/components/navigation/AnnouncementBar";
interface StorefrontShellProps {
  children: React.ReactNode;
  showMiniCart?: boolean;
}

export default function StorefrontShell({ children, showMiniCart = false }: StorefrontShellProps) {
  return (
    <>
      <AnnouncementBar />

      <Navbar />

      <main className="min-h-screen">{children}</main>

      <Footer />

      {showMiniCart && <MiniCart />}
    </>
  );
}
