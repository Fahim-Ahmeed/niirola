interface CategoryProductsErrorProps {
  onRetry: () => void;
}

export default function CategoryProductsError({ onRetry }: CategoryProductsErrorProps) {
  return (
    <div
      className="
        rounded-2xl
        border
        border-[#E5EAE7]
        bg-[var(--color-light)]
        px-6
        py-12
        text-center
      "
    >
      <h2 className="text-lg font-semibold text-[var(--color-text)]">
        Products couldn’t be loaded
      </h2>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#7A8A80]">
        We’re having trouble loading the products in this category. Please try again.
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="
          mt-6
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
