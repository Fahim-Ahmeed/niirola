import { Suspense } from "react";

import CheckoutPageContent from "@/features/checkout/components/CheckoutPageContent";

function CheckoutLoading() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="animate-pulse space-y-6">
        <div className="h-8 w-40 rounded bg-[#E8ECE8]" />

        <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
          <div className="h-72 rounded-2xl bg-[#F3F6F4]" />
          <div className="h-72 rounded-2xl bg-[#F3F6F4]" />
        </div>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutLoading />}>
      <CheckoutPageContent />
    </Suspense>
  );
}
