export default function MediaLoadingState() {
  return (
    <section
      aria-label="Loading media"
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
    >
      {Array.from({ length: 10 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-[#E1E7E2] bg-white shadow-sm"
        >
          <div className="aspect-square animate-pulse bg-[#EEF2EF]" />

          <div className="space-y-3 p-3.5">
            <div className="h-4 w-3/4 animate-pulse rounded bg-[#EEF2EF]" />

            <div className="h-3 w-full animate-pulse rounded bg-[#F1F4F2]" />

            <div className="flex justify-between gap-3">
              <div className="h-3 w-20 animate-pulse rounded bg-[#F1F4F2]" />
              <div className="h-3 w-16 animate-pulse rounded bg-[#F1F4F2]" />
            </div>

            <div className="h-9 w-full animate-pulse rounded-lg bg-[#EEF2EF]" />
          </div>
        </div>
      ))}
    </section>
  );
}
