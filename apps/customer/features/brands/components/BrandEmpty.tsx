import Link from "next/link";

export default function BrandEmpty() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center py-10">
      <div className="max-w-md text-center">
        <h2 className="text-xl font-semibold text-[var(--color-text)] sm:text-2xl">
          No brands available
        </h2>

        <p className="mt-2 text-sm leading-6 text-[#7A8A80]">
          There are no active brands available at the moment.
        </p>

        <Link
          href="/shop"
          className="
            mt-6
            inline-flex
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
          Shop Products
        </Link>
      </div>
    </div>
  );
}
