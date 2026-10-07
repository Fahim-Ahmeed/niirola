import { Suspense } from "react";

import OrdersPageContent from "@/features/order/components/OrdersPageContent";

function OrdersPageFallback() {
  return (
    <main
      className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8"
      aria-label="Loading orders"
      aria-busy="true"
    >
      {/* Header skeleton */}
      <div className="mb-7">
        <div className="h-8 w-40 animate-pulse rounded-lg bg-[#E8ECE8]" />
        <div className="mt-2 h-4 w-56 animate-pulse rounded-lg bg-[#F0F3F1]" />
      </div>

      {/* Filter skeleton */}
      <div className="mb-6 flex gap-2 overflow-hidden" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((item) => (
          <div key={item} className="h-10 w-24 shrink-0 animate-pulse rounded-xl bg-[#E8ECE8]" />
        ))}
      </div>

      {/* Order skeletons */}
      <div className="space-y-4" aria-hidden="true">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-44 animate-pulse rounded-2xl border border-[#E8ECE8] bg-[#F8FBF9]"
          />
        ))}
      </div>
    </main>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<OrdersPageFallback />}>
      <OrdersPageContent />
    </Suspense>
  );
}
