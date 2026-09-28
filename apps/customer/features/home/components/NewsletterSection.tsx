"use client";

import { FormEvent, useState } from "react";

export default function NewsletterSection() {
  const [email, setEmail] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email.trim()) {
      return;
    }

    // Newsletter subscription backend integration can be added later.
    setEmail("");
  };

  return (
    <section className="px-4 py-10">
      <div
        className="
          mx-auto
          w-full
          max-w-5xl
          overflow-hidden
          rounded-3xl
          bg-[var(--color-secondary)]
          px-6
          py-12
          text-white
          sm:px-10
          lg:px-16
        "
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--color-accent)]">
            Stay Connected
          </p>

          <h2 className="mt-3 font-['Plus_Jakarta_Sans'] text-2xl font-semibold sm:text-3xl">
            Get beauty updates from Niirola
          </h2>

          <p className="mt-3 text-sm leading-6 text-white/70">
            Subscribe for product launches, special offers, and beauty updates.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-6 flex max-w-lg flex-col gap-3 sm:flex-row"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>

            <input
              id="newsletter-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email"
              required
              className="
                min-w-0
                flex-1
                rounded-xl
                border
                border-white/15
                bg-white
                px-4
                py-3
                text-sm
                text-[var(--color-text)]
                outline-none
                placeholder:text-[#8A968F]
                focus:border-[var(--color-primary)]
                focus:ring-2
                focus:ring-[var(--color-primary)]/20
              "
            />

            <button
              type="submit"
              className="
                rounded-xl
                bg-[var(--color-button)]
                px-6
                py-3
                text-sm
                font-medium
                text-white
                transition
                hover:opacity-90
                focus:outline-none
                focus:ring-2
                focus:ring-[var(--color-primary)]
                focus:ring-offset-2
                focus:ring-offset-[var(--color-secondary)]
              "
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
