import Link from "next/link";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-[#f8f6f2]">
      <header className="border-b border-[#e8e1d8] bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link
            href="/"
            className="text-lg font-semibold tracking-[0.18em] text-[#1f1b18] transition-opacity hover:opacity-75"
          >
            NIROOLA
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#5f554c] transition-colors hover:text-[#1f5c45]"
          >
            <span aria-hidden="true">←</span>
            <span>Back to Store</span>
          </Link>
        </div>
      </header>

      {children}
    </div>
  );
}
