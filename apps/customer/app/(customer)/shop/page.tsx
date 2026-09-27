import { Suspense } from "react";

import ShopPageContent from "@/features/shop/components/ShopPageContent";

export default function ShopPage() {
  return (
    <Suspense fallback={null}>
      <ShopPageContent />
    </Suspense>
  );
}
