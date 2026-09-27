export default function CategoryEmpty() {
  return (
    <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-[#E5EAE7] bg-[var(--color-background)] px-6 text-center">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#8A9990]">Categories</p>

        <h2 className="mt-2 text-lg font-semibold text-[var(--color-text)]">
          No categories available
        </h2>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#7A8A80]">
          There are no categories available right now. Please check back soon.
        </p>
      </div>
    </div>
  );
}
