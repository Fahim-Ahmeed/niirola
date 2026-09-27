export default function BrandLoading() {
  return (
    <div
      className="
        grid
        grid-cols-2
        gap-4
        sm:grid-cols-3
        md:grid-cols-4
        lg:grid-cols-5
      "
      role="status"
      aria-live="polite"
      aria-label="Loading brands"
    >
      {Array.from({ length: 10 }).map((_, index) => (
        <div key={index} className="rounded-2xl border border-[#E5EAE7] bg-white p-4 sm:p-5">
          <div className="mx-auto aspect-square w-full max-w-32 animate-pulse rounded-xl bg-[var(--color-light)]" />

          <div className="mx-auto mt-5 h-5 w-24 animate-pulse rounded bg-[var(--color-accent)]" />

          <div className="mx-auto mt-2 h-3 w-32 animate-pulse rounded bg-[var(--color-accent)]" />
        </div>
      ))}
    </div>
  );
}
