import { Suspense } from "react";

import ProfileAddressesPageContent from "@/features/profile/components/ProfileAddressesPageContent";

function AddressPageFallback() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-[#E8ECE8]" />

        <div className="space-y-4">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-40 animate-pulse rounded-2xl border border-[#E8ECE8] bg-[#F8FBF9]"
            />
          ))}
        </div>
      </div>
    </main>
  );
}

export default function ProfileAddressesPage() {
  return (
    <Suspense fallback={<AddressPageFallback />}>
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <ProfileAddressesPageContent />
      </main>
    </Suspense>
  );
}
