import Link from "next/link";

export default function NotFound() {
  return (
    <main
      className="
        flex
        min-h-[60vh]
        items-center
        justify-center
        px-4
        py-12
      "
    >
      <section className="w-full max-w-md text-center">
        <p
          className="
            text-6xl
            font-bold
            tracking-tight
            text-[var(--color-primary)]
          "
          aria-hidden="true"
        >
          404
        </p>

        <h1 className="mt-4 text-2xl font-semibold text-[var(--color-text)]">Page not found</h1>

        <p className="mt-2 text-sm leading-6 text-[#7A8A80]">
          The page you’re looking for doesn’t exist or may have been moved.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="
              inline-flex
              items-center
              justify-center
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
            Go Home
          </Link>

          <Link
            href="/shop"
            className="
              inline-flex
              items-center
              justify-center
              rounded-lg
              border
              border-[#D9E1DC]
              bg-white
              px-5
              py-2.5
              text-sm
              font-medium
              text-[var(--color-text)]
              transition
              hover:border-[var(--color-primary)]/40
              hover:text-[var(--color-primary)]
              focus:outline-none
              focus:ring-2
              focus:ring-[var(--color-primary)]
              focus:ring-offset-2
            "
          >
            Browse Shop
          </Link>
        </div>
      </section>
    </main>
  );
}
