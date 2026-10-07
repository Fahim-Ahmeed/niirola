export default function OrderLoadingState() {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#E1E7E2] bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-[1050px] w-full">
          <thead>
            <tr className="border-b border-[#E8EDE9] bg-[#F8FAF8]">
              {[
                'Order',
                'Customer',
                'Total',
                'Payment',
                'Order Status',
                'Shipment',
                'Date',
                'Action',
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[#7A887F]"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E8EDE9]">
            {Array.from({ length: 7 }).map((_, index) => (
              <tr key={index}>
                {Array.from({ length: 8 }).map((__, cellIndex) => (
                  <td key={cellIndex} className="px-4 py-5">
                    <div
                      className={`h-4 animate-pulse rounded bg-[#EEF2EF] ${
                        cellIndex === 1
                          ? 'w-36'
                          : cellIndex === 2
                            ? 'w-20'
                            : cellIndex === 7
                              ? 'ml-auto w-14'
                              : 'w-24'
                      }`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
