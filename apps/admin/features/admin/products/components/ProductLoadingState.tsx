export default function ProductLoadingState() {
  return (
    <section
      aria-label="Loading products"
      aria-busy="true"
      className="overflow-hidden rounded-2xl border border-[#E1E7E2] bg-white shadow-sm"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px]">
          <thead className="border-b border-[#E8EDE9] bg-[#F8FAF8]">
            <tr>
              {['Product', 'Brand', 'Category', 'Status', 'Created', 'Actions'].map((heading) => (
                <th
                  key={heading}
                  className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-[#8A9990]"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#EEF2EF]">
            {Array.from({ length: 6 }).map((_, index) => (
              <tr key={index}>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 shrink-0 animate-pulse rounded-xl bg-[#E8EDE9]" />

                    <div className="space-y-2">
                      <div className="h-4 w-40 animate-pulse rounded bg-[#E8EDE9]" />
                      <div className="h-3 w-28 animate-pulse rounded bg-[#F0F3F1]" />
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4">
                  <div className="h-4 w-24 animate-pulse rounded bg-[#E8EDE9]" />
                </td>

                <td className="px-5 py-4">
                  <div className="h-4 w-28 animate-pulse rounded bg-[#E8EDE9]" />
                </td>

                <td className="px-5 py-4">
                  <div className="h-6 w-16 animate-pulse rounded-full bg-[#E8EDE9]" />
                </td>

                <td className="px-5 py-4">
                  <div className="h-4 w-24 animate-pulse rounded bg-[#E8EDE9]" />
                </td>

                <td className="px-5 py-4">
                  <div className="ml-auto flex w-fit gap-2">
                    <div className="h-8 w-8 animate-pulse rounded-lg bg-[#E8EDE9]" />
                    <div className="h-8 w-8 animate-pulse rounded-lg bg-[#E8EDE9]" />
                    <div className="h-8 w-8 animate-pulse rounded-lg bg-[#E8EDE9]" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
