"use client";

import { ReactNode } from "react";

type AuthLayoutProps = {
  children: ReactNode;
  title: string;
  description: string;
};

export default function AuthLayout({ children, title, description }: AuthLayoutProps) {
  return (
    <main className="min-h-screen bg-stone-50">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* Brand Section */}
        <section className="hidden lg:flex flex-col justify-between bg-stone-900 p-12 text-white">
          <div>
            <h1 className="text-3xl font-semibold tracking-[0.2em]">NIIROLA</h1>

            <p className="mt-3 max-w-sm text-sm leading-6 text-stone-300">
              Beauty, care, and confidence — thoughtfully made for you.
            </p>
          </div>

          <div className="max-w-md">
            <p className="text-4xl font-light leading-tight">Your beauty journey starts here.</p>

            <p className="mt-5 text-sm leading-6 text-stone-400">
              Discover products curated to make everyday self-care feel effortless and beautiful.
            </p>
          </div>

          <p className="text-xs text-stone-500">
            © {new Date().getFullYear()} Niirola. All rights reserved.
          </p>
        </section>

        {/* Form Section */}
        <section className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-10">
          <div className="w-full max-w-md">
            {/* Mobile Brand */}
            <div className="mb-10 lg:hidden">
              <h1 className="text-2xl font-semibold tracking-[0.2em] text-stone-900">NIIROLA</h1>
            </div>

            {/* Heading */}
            <div className="mb-8">
              <h2 className="text-3xl font-semibold tracking-tight text-stone-900">{title}</h2>

              <p className="mt-2 text-sm leading-6 text-stone-500">{description}</p>
            </div>

            {/* Form Content */}
            <div>{children}</div>
          </div>
        </section>
      </div>
    </main>
  );
}
