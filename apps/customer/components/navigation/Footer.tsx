"use client";

import Link from "next/link";

import { useStorefrontSettings } from "@/providers/StorefrontSettingsProvider";

export default function Footer() {
  const { general, footer } = useStorefrontSettings();

  if (!footer.isEnabled) {
    return null;
  }

  const visibleColumns = [...footer.columns]
    .filter((column) => column.isVisible)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <footer className="border-t border-stone-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="text-xl font-semibold text-[var(--color-secondary)]">
              {general.storeName}
            </Link>

            {general.tagline && (
              <p className="mt-3 max-w-xs text-sm leading-6 text-stone-600">{general.tagline}</p>
            )}
          </div>

          {visibleColumns.map((column) => {
            const visibleLinks = [...column.links]
              .filter((link) => link.isVisible)
              .sort((a, b) => a.sortOrder - b.sortOrder);

            return (
              <div key={`${column.title}-${column.sortOrder}`}>
                <h2 className="text-sm font-semibold text-[var(--color-text)]">{column.title}</h2>

                {visibleLinks.length > 0 && (
                  <ul className="mt-4 space-y-3">
                    {visibleLinks.map((link) => (
                      <li key={`${link.href}-${link.sortOrder}`}>
                        <Link
                          href={link.href}
                          target={link.openInNewTab ? "_blank" : undefined}
                          rel={link.openInNewTab ? "noopener noreferrer" : undefined}
                          className="text-sm text-stone-600 transition hover:text-[var(--color-primary)]"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-10 border-t border-stone-200 pt-6">
          <p className="text-center text-sm text-stone-500">{footer.copyrightText}</p>
        </div>
      </div>
    </footer>
  );
}
