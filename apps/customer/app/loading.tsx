export default function Loading() {
  return (
    <main
      className="flex min-h-[60vh] items-center justify-center px-4 py-12"
      aria-label="Loading"
      role="status"
    >
      <div className="flex flex-col items-center">
        <div
          className="
            h-10
            w-10
            animate-spin
            rounded-full
            border-4
            border-[var(--color-accent)]
            border-t-[var(--color-primary)]
          "
          aria-hidden="true"
        />

        <p className="mt-4 text-sm text-[#7A8A80]">Loading...</p>
      </div>
    </main>
  );
}
