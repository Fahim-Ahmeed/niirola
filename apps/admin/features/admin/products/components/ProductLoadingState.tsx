export default function ProductLoadingState() {
  return (
    <section
      aria-label="Loading products"
      aria-busy="true"
      className="rounded-2xl border border-[#E1E7E2] bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="space-y-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 border-b border-[#EEF1EF] pb-4 last:border-b-0 last:pb-0"
          >
            <div className="h-12 w-12 shrink-0 animate-pulse rounded-xl bg-[#E8ECE9]" />

            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-4 w-1/3 animate-pulse rounded bg-[#E8ECE9]" />

              <div className="h-3 w-1/2 animate-pulse rounded bg-[#EEF1EF]" />
            </div>

            <div className="hidden h-8 w-20 animate-pulse rounded-lg bg-[#EEF1EF] sm:block" />
          </div>
        ))}
      </div>
    </section>
  );
}
