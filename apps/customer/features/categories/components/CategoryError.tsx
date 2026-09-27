interface CategoryErrorProps {
  onRetry: () => void;
}

export default function CategoryError({ onRetry }: CategoryErrorProps) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-[#E5EAE7] bg-[var(--color-background)] px-6 text-center">
      <h2 className="text-lg font-semibold text-[var(--color-text)]">Unable to load categories</h2>

      <p className="mt-2 max-w-md text-sm leading-6 text-[#7A8A80]">
        Something went wrong while loading the categories. Please try again.
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="
          mt-6
          rounded-lg
          bg-[var(--color-button)]
          px-5
          py-2.5
          text-sm
          font-medium
          text-white
          transition
          hover:opacity-90
          focus:outline-none
          focus:ring-2
          focus:ring-[var(--color-primary)]
          focus:ring-offset-2
        "
      >
        Try Again
      </button>
    </div>
  );
}
