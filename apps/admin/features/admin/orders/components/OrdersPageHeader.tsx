interface OrdersPageHeaderProps {
  orderCount: number;
}

export default function OrdersPageHeader({ orderCount }: OrdersPageHeaderProps) {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#263A31]">Orders</h1>

        <p className="mt-1 text-sm text-[#6F8075]">
          Manage customer orders, payments, and shipments.
        </p>
      </div>

      <div className="rounded-xl border border-[#DDE5DF] bg-white px-4 py-2.5 shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wide text-[#8A988F]">Total Orders</p>

        <p className="mt-0.5 text-lg font-bold text-[#263A31]">{orderCount}</p>
      </div>
    </header>
  );
}
