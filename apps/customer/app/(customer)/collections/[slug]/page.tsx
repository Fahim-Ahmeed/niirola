import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import CollectionPageContent from "@/features/collections/components/CollectionPageContent";

interface CollectionPageProps {
  params: Promise<{
    slug: string;
  }>;
}

interface BannerImage {
  url: string;
  alt?: string;
}

interface CollectionBanner {
  _id: string;
  slug: string;
  title: string;
  subtitle?: string;
  description?: string;

  linkType?:
    | "product"
    | "products"
    | "bundle"
    | "bundles"
    | "category"
    | "categories"
    | "brand"
    | "brands"
    | "custom"
    | null;

  desktopImage: BannerImage;
  mobileImage?: BannerImage | null;
}

interface BannerResponse {
  success: boolean;
  message?: string;
  data?: CollectionBanner;
}

async function getCollectionBanner(slug: string): Promise<CollectionBanner | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!apiUrl || !slug) {
    return null;
  }

  try {
    const response = await fetch(`${apiUrl}/banners/slug/${encodeURIComponent(slug)}`, {
      method: "GET",
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const result = (await response.json()) as BannerResponse;

    if (!result.success || !result.data) {
      return null;
    }

    return result.data;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params;

  const banner = await getCollectionBanner(slug);

  if (!banner) {
    return {
      title: "Collection Not Found",
    };
  }

  const title = banner.title;

  const description =
    banner.description?.trim() || banner.subtitle?.trim() || `Explore ${banner.title} at Niirola.`;

  const image = banner.desktopImage?.url || banner.mobileImage?.url;

  return {
    title,
    description,

    openGraph: {
      title,
      description,
      type: "website",

      ...(image
        ? {
            images: [
              {
                url: image,
                alt: banner.desktopImage?.alt || banner.title,
              },
            ],
          }
        : {}),
    },

    twitter: {
      card: image ? "summary_large_image" : "summary",

      title,
      description,

      ...(image
        ? {
            images: [image],
          }
        : {}),
    },
  };
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { slug } = await params;

  const banner = await getCollectionBanner(slug);

  if (!banner) {
    notFound();
  }

  return (
    <Suspense fallback={null}>
      <CollectionPageContent slug={slug} initialBanner={banner} />
    </Suspense>
  );
}
