import Image from "next/image";
import Link from "next/link";

import type { Brand } from "../types/brand.types";

interface BrandDetailsHeaderProps {
  brand: Brand;
}

export default function BrandDetailsHeader({ brand }: BrandDetailsHeaderProps) {
  const appearance = brand.appearance;

  return (
    <>
      {/* Breadcrumb */}
      <nav className="mb-6 text-sm text-[#7A8A80]" aria-label="Breadcrumb">
        <Link href="/brands" className="transition hover:text-[var(--color-primary)]">
          Brands
        </Link>

        <span className="mx-2" aria-hidden="true">
          /
        </span>

        <span className="text-[var(--color-text)]">{brand.name}</span>
      </nav>

      {/* Brand Header */}
      <section
        className="
          rounded-2xl
          border
          p-5
          sm:p-8
        "
        style={{
          backgroundColor: appearance?.cardBackgroundColor ?? "var(--color-accent)",
          borderColor: appearance?.cardBorderColor ?? "#E5EAE7",
        }}
      >
        <div
          className="
            flex
            flex-col
            items-center
            gap-6
            text-center
            sm:flex-row
            sm:text-left
          "
        >
          <div
            className="
              flex
              h-28
              w-28
              shrink-0
              items-center
              justify-center
              overflow-hidden
              rounded-2xl
              shadow-sm
              sm:h-36
              sm:w-36
            "
            style={{
              backgroundColor: appearance?.logoBackgroundColor ?? "#ffffff",
            }}
          >
            {brand.logo?.url ? (
              <Image
                src={brand.logo.url}
                alt={brand.logo.alt || `${brand.name} logo`}
                width={144}
                height={144}
                className="h-full w-full object-contain p-5"
              />
            ) : (
              <span
                className="text-4xl font-semibold"
                style={{
                  color: appearance?.titleColor ?? "var(--color-primary)",
                }}
              >
                {brand.name.charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          <div>
            <p
              className="text-sm font-medium"
              style={{
                color: appearance?.titleColor ?? "var(--color-primary)",
              }}
            >
              Brand Collection
            </p>

            <h1
              className="
                mt-1
                text-2xl
                font-semibold
                tracking-tight
                sm:text-3xl
              "
              style={{
                color: appearance?.titleColor ?? "var(--color-text)",
              }}
            >
              {brand.name}
            </h1>

            {brand.description && (
              <p
                className="
                  mt-3
                  max-w-2xl
                  text-sm
                  leading-6
                "
                style={{
                  color: appearance?.descriptionColor ?? "#687970",
                }}
              >
                {brand.description}
              </p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
