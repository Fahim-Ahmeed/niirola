"use client";

import { ReactNode } from "react";

type AuthLayoutProps = {
  children: ReactNode;
  title: string;
  description: string;
};

export default function AuthLayout({ children, title, description }: AuthLayoutProps) {
  return (
    <main className="min-h-screen bg-[var(--color-background)]">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* =================================================
            BRAND SECTION
        ================================================= */}

        <section className="hidden flex-col justify-between bg-[#1F2923] p-12 text-white lg:flex">
          {/* Brand */}
          <div>
            <h1 className="text-3xl font-semibold tracking-[0.2em]">NIIROLA</h1>

            <p className="mt-3 max-w-sm text-sm leading-6 text-[#D4DCD6]">
              Beauty, care, and confidence — thoughtfully made for you.
            </p>
          </div>

          {/* Brand Message */}
          <div className="max-w-md">
            <p className="text-4xl font-light leading-tight text-white">
              Your beauty journey starts here.
            </p>

            <p className="mt-5 text-sm leading-6 text-[#AEBBB1]">
              Discover products curated to make everyday self-care feel effortless and beautiful.
            </p>
          </div>

          {/* Copyright */}
          <p className="text-xs text-[#87998B]">
            © {new Date().getFullYear()} Niirola. All rights reserved.
          </p>
        </section>

        {/* =================================================
            FORM SECTION
        ================================================= */}

        <section className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-10">
          <div className="w-full max-w-md">
            {/* Mobile Brand */}
            <div className="mb-10 lg:hidden">
              <h1 className="text-2xl font-semibold tracking-[0.2em] text-[var(--color-text)]">
                NIIROLA
              </h1>
            </div>

            {/* Heading */}
            <div className="mb-8">
              <h2 className="text-3xl font-semibold tracking-tight text-[var(--color-text)]">
                {title}
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#6F8075]">{description}</p>
            </div>

            {/* Form Content */}
            <div>{children}</div>
          </div>
        </section>
      </div>
    </main>
  );
}
