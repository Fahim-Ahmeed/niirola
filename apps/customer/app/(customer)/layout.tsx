import type { ReactNode } from "react";

import Navbar from "@/components/navigation/Navbar";

interface CustomerLayoutProps {
  children: ReactNode;
}

export default function CustomerLayout({ children }: CustomerLayoutProps) {
  return (
    <>
      <Navbar />

      <main className="min-h-screen">{children}</main>
    </>
  );
}
