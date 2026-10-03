import StorefrontShell from "@/components/layout/StorefrontShell";

export default function CustomerLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <StorefrontShell showMiniCart>{children}</StorefrontShell>;
}
