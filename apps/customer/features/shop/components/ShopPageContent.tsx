"use client";

import ShopProductGrid from "./ShopProductGrid";

export default function ShopPageContent() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* =====================================================
          SHOP HEADER
      ===================================================== */}

      <header>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--color-primary)]">
          Niirola Beauty
        </p>

        <h1 className="mt-2 text-2xl font-semibold text-[var(--color-text)] sm:text-3xl">Shop</h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#7A8A80]">
          Discover skincare and beauty essentials curated for your everyday routine.
        </p>
      </header>

      {/* =====================================================
          PRODUCT SECTION
      ===================================================== */}

      <section className="mt-8">
        <ShopProductGrid />
      </section>
    </main>
  );
}
