"use client";

import AnnouncementBar from "@/components/navigation/AnnouncementBar";
import BackToTopButton from "@/components/navigation/BackToTopButton";
import Footer from "@/components/navigation/Footer";
import Navbar from "@/components/navigation/Navbar";
import MiniCart from "@/features/cart/components/MiniCart";
import WhatsAppButton from "@/components/navigation/WhatsAppButton";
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

      <BackToTopButton />
      <WhatsAppButton />
      {showMiniCart && <MiniCart />}
    </>
  );
}
