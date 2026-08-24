import Navbar from "@/components/navigation/Navbar";
import MiniCart from "@/features/cart/components/MiniCart";

export default function StoreLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Navbar />

      <main>{children}</main>

      <MiniCart />
    </>
  );
}
