import Link from "next/link";
import { CheckCircle2, ShoppingBag } from "lucide-react";

interface OrderSuccessPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function OrderSuccessPage({ params }: OrderSuccessPageProps) {
  const { id } = await params;

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md text-center">
        {/* SUCCESS ICON */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E8F1EC] text-[var(--color-primary)]">
          <CheckCircle2 size={34} strokeWidth={1.8} />
        </div>

        {/* TITLE */}
        <h1 className="mt-5 text-2xl font-semibold text-[var(--color-text)]">
          Order Placed Successfully
        </h1>

        {/* DESCRIPTION */}
        <p className="mt-2 text-sm leading-6 text-[#6F8075]">
          Thank you for your order. Your order has been successfully created.
        </p>

        {/* ORDER ID */}
        <div className="mt-6 rounded-xl border border-[#E8ECE8] bg-[#F8FBF9] p-4">
          <p className="text-xs text-[#7A8A80]">Order ID</p>

          <p className="mt-1 break-all text-sm font-medium text-[#334139]">{id}</p>
        </div>

        {/* ACTIONS */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link
            href={`/order/${id}`}
            className="
              inline-flex
              items-center
              justify-center
              gap-2
              rounded-xl
              border
              border-[var(--color-primary)]
              bg-white
              px-5
              py-3
              text-sm
              font-medium
              text-[var(--color-primary)]
              transition-colors
              hover:bg-[#E8F1EC]
            "
          >
            View Orders
          </Link>

          <Link
            href="/shop"
            className="
              inline-flex
              items-center
              justify-center
              gap-2
              rounded-xl
              bg-[var(--color-primary)]
              px-5
              py-3
              text-sm
              font-medium
              text-white
              transition-colors
              hover:bg-[#24543E]
            "
          >
            <ShoppingBag size={17} strokeWidth={1.8} />
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
