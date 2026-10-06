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
      <nav className="mb-5 flex items-center text-sm" aria-label="Breadcrumb">
        <Link
          href="/brands"
          className="
            text-[var(--color-primary)]
            transition-opacity
            hover:opacity-80
          "
        >
          Brands
        </Link>

        <span className="mx-2 text-[#A3AEA8]" aria-hidden="true">
          /
        </span>

        <span className="truncate text-[var(--color-text)]" aria-current="page">
          {brand.name}
        </span>
      </nav>

      {/* Brand Header */}
      <section
        className="
          overflow-hidden
          rounded-2xl
          border
        "
        style={{
          backgroundColor: appearance?.cardBackgroundColor ?? "var(--color-accent)",
          borderColor: appearance?.cardBorderColor ?? "#E5EAE7",
        }}
      >
        <div
          className="
            flex
            min-h-[190px]
            items-center
            gap-6
            p-6
            sm:min-h-[220px]
            sm:gap-8
            sm:p-8
            lg:gap-10
            lg:p-10
          "
        >
          {/* Brand Logo */}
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
              sm:h-36
              sm:w-36
              lg:h-40
              lg:w-40
            "
            style={{
              backgroundColor: appearance?.logoBackgroundColor ?? "#FFFFFF",
            }}
          >
            {brand.logo?.url ? (
              <Image
                src={brand.logo.url}
                alt={brand.logo.alt || `${brand.name} logo`}
                width={160}
                height={160}
                sizes="160px"
                className="
                  h-full
                  w-full
                  object-contain
                  p-5
                  sm:p-6
                "
              />
            ) : (
              <span
                className="
                  text-4xl
                  font-semibold
                  sm:text-5xl
                "
                style={{
                  color: appearance?.titleColor ?? "var(--color-primary)",
                }}
              >
                {brand.name.charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          {/* Brand Information */}
          <div className="min-w-0 flex-1">
            <p
              className="
                text-xs
                font-semibold
                uppercase
                tracking-[0.14em]
                sm:text-sm
              "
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
                leading-tight
                tracking-tight
                sm:text-3xl
                lg:text-4xl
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
                  w-full
                  text-sm
                  leading-6
                  sm:text-base
                  sm:leading-7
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
