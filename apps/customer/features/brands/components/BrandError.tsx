interface BrandErrorProps {
  onRetry: () => void;
}

export default function BrandError({ onRetry }: BrandErrorProps) {
  return (
    <div className="flex min-h-[40vh] items-center justify-center py-10">
      <div className="max-w-md text-center">
        <h2 className="text-xl font-semibold text-[var(--color-text)] sm:text-2xl">
          Brands couldn’t be loaded
        </h2>

        <p className="mt-2 text-sm leading-6 text-[#7A8A80]">
          Something went wrong while loading the brands. Please try again.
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
    </div>
  );
}
