import { CreditCard } from 'lucide-react';

export default function PaymentEmptyState() {
  return (
    <div className="rounded-2xl border border-[#E1E7E2] bg-white px-6 py-12 text-center shadow-sm">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F1EC] text-[#1F5C45]">
        <CreditCard size={22} />
      </div>

      <h2 className="mt-4 text-sm font-semibold text-[#263A31]">No payments found</h2>

      <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-[#8A9890]">
        No payment transactions match the current search or filter criteria.
      </p>
    </div>
  );
}
