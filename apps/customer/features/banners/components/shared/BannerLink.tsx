"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import type { CustomerBanner } from "../../types/banner.types";

interface BannerLinkProps {
  banner: CustomerBanner;
  children: ReactNode;
  className?: string;
}

export default function BannerLink({ banner, children, className }: BannerLinkProps) {
  const href = getBannerHref(banner);

  if (!href) {
    return <>{children}</>;
  }

  const isExternal = href.startsWith("http://") || href.startsWith("https://");

  if (isExternal) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

function getBannerHref(banner: CustomerBanner): string | null {
  switch (banner.linkType) {
    /*
     * ==========================================================
     * SINGULAR ROUTES
     * ==========================================================
     */

    case "product":
      return banner.product?.slug ? `/product/${banner.product.slug}` : null;

    case "bundle":
      return banner.bundle?.slug ? `/bundle/${banner.bundle.slug}` : null;

    case "category":
      return banner.category?.slug ? `/categories/${banner.category.slug}` : null;

    case "brand":
      return banner.brand?.slug ? `/brands/${banner.brand.slug}` : null;

    /*
     * ==========================================================
     * COLLECTION ROUTES
     * ==========================================================
     *
     * The banner slug identifies the collection.
     *
     * Example:
     *
     * Eid Sale
     *   ↓
     * eid-sale
     *   ↓
     * /collections/eid-sale
     */

    case "products":
    case "bundles":
    case "categories":
    case "brands":
      return banner.slug ? `/collections/${banner.slug}` : null;

    /*
     * ==========================================================
     * CUSTOM URL
     * ==========================================================
     */

    case "custom": {
      const customUrl = banner.customUrl?.trim();

      if (!customUrl) {
        return null;
      }

      if (
        customUrl.startsWith("/") ||
        customUrl.startsWith("http://") ||
        customUrl.startsWith("https://")
      ) {
        return customUrl;
      }

      return null;
    }

    default:
      return null;
  }
}
