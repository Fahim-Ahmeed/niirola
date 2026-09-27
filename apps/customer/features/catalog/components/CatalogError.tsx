interface CatalogErrorProps {
  onRetry: () => void;
}

export default function CatalogError({ onRetry }: CatalogErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <h2 className="text-lg font-semibold text-[var(--color-text)]">Unable to load products</h2>

      <p className="mt-2 max-w-md text-sm leading-6 text-[#7A8A80]">
        Something went wrong while loading the products. Please try again.
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="
          mt-5
          rounded-lg
          bg-[var(--color-primary)]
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
