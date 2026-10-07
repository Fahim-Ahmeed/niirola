interface OrderEmptyStateProps {
  title: string;
  description: string;
}

export default function OrderEmptyState({ title, description }: OrderEmptyStateProps) {
  return (
    <section className="rounded-2xl border border-[#E1E7E2] bg-white px-6 py-14 text-center shadow-sm">
      <div
        aria-hidden="true"
        className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F1EC] text-[#1F5C45]"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-5 w-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 7.5 12 3l9 4.5M4.5 8.5V18L12 21l7.5-3V8.5M12 21V12M4.5 8.5 12 12l7.5-3.5"
          />
        </svg>
      </div>

      <h2 className="mt-4 text-base font-semibold text-[#263A31]">{title}</h2>

      <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-[#6F8075]">{description}</p>
    </section>
  );
}
