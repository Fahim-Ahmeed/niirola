"use client";

import { useEffect } from "react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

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
      <section
        className="
          w-full
          max-w-md
          rounded-2xl
          border
          border-[#E5EAE7]
          bg-white
          px-6
          py-10
          text-center
          shadow-sm
        "
        role="alert"
      >
        <div
          className="
            mx-auto
            flex
            h-12
            w-12
            items-center
            justify-center
            rounded-full
            bg-[var(--color-accent)]
            text-lg
            font-semibold
            text-[var(--color-primary)]
          "
          aria-hidden="true"
        >
          !
        </div>

        <h1 className="mt-5 text-xl font-semibold text-[var(--color-text)]">
          Something went wrong
        </h1>

        <p className="mt-2 text-sm leading-6 text-[#7A8A80]">
          We couldn’t load this page right now. Please try again.
        </p>

        <button
          type="button"
          onClick={reset}
          className="
            mt-6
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
          Try Again
        </button>
      </section>
    </main>
  );
}
