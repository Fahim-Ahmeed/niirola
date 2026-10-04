import type { Metadata } from "next";

import StorefrontSettingsProvider, {
  type HomepageSectionKey,
} from "@/providers/StorefrontSettingsProvider";

import GoogleAuthProvider from "@/features/auth/components/GoogleAuthProvider";
import AuthProviderWrapper from "@/features/auth/context/AuthProviderWrapper";

import ToastProvider from "@/components/ui/toast/ToastProvider";
import ReduxProvider from "@/providers/ReduxProvider";
import ModalProvider from "@/components/ui/modal/ModalProvider";

import "./globals.css";

/* -------------------------------------------------------------------------- */
/* Site URL                                                                   */
/* -------------------------------------------------------------------------- */

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://niroolabd.com").replace(/\/+$/, "");

/* -------------------------------------------------------------------------- */
/* API RESPONSE TYPES                                                         */
/* -------------------------------------------------------------------------- */

interface StorefrontSettingsResponse {
  success: boolean;

  data?: {
    general?: {
      storeName?: string;
      tagline?: string;
      isStorefrontEnabled?: boolean;

      announcementBar?: {
        isEnabled?: boolean;
        message?: string;
        href?: string;
      };
    };

    favicon?: {
      mediaId?: string;
      url?: string;
      publicId?: string;
    };

    whatsapp?: {
      isEnabled?: boolean;
      phoneNumber?: string;
      defaultLabel?: string;
      defaultMessage?: string;
      position?: "bottom-left" | "bottom-right";
    };

    navbar?: {
      isEnabled?: boolean;
      backgroundColor?: string;
      textColor?: string;
      activeTextColor?: string;
      hoverBackgroundColor?: string;
      borderColor?: string;

      logo?: {
        mediaId?: string;
        url?: string;
        publicId?: string;
        alt?: string;
      };

      items?: Array<{
        _id?: string;
        label?: string;
        href?: string;
        isVisible?: boolean;
        sortOrder?: number;
        openInNewTab?: boolean;
      }>;
    };

    homepage?: {
      isEnabled?: boolean;

      sections?: Array<{
        _id?: string;
        key?: string;
        isVisible?: boolean;
        sortOrder?: number;

        content?: {
          heading?: string;
          subHeading?: string;
          description?: string;
        };

        appearance?: {
          backgroundColor?: string;
          textColor?: string;
          headingColor?: string;
          borderColor?: string;
          borderWidth?: number;
          borderRadius?: number;
        };

        typography?: {
          headingSize?: number;
          headingWeight?: number;
          headingAlign?: "left" | "center" | "right";
          subHeadingSize?: number;
          subHeadingWeight?: number;
          bodySize?: number;
          bodyWeight?: number;
          bodyAlign?: "left" | "center" | "right";
          lineHeight?: number;
        };
      }>;
    };

    footer?: {
      isEnabled?: boolean;

      columns?: Array<{
        title?: string;
        isVisible?: boolean;
        sortOrder?: number;

        links?: Array<{
          label?: string;
          href?: string;
          isVisible?: boolean;
          sortOrder?: number;
          openInNewTab?: boolean;
        }>;
      }>;

      copyrightText?: string;
    };

    theme?: {
      primaryColor?: string;
      secondaryColor?: string;
      accentColor?: string;
      backgroundColor?: string;
      textColor?: string;
      buttonColor?: string;
    };
  };
}

/* -------------------------------------------------------------------------- */
/* DEFAULT STOREFRONT SETTINGS                                                */
/* -------------------------------------------------------------------------- */

const defaultStorefrontSettings = {
  general: {
    storeName: "Niroola",
    tagline: "Professional Cosmetics E-commerce Platform",
    isStorefrontEnabled: true,

    announcementBar: {
      isEnabled: false,
      message: "",
      href: "",
    },
  },

  favicon: {
    mediaId: "",
    url: "/favicon.ico",
    publicId: "",
  },

  whatsapp: {
    isEnabled: false,
    phoneNumber: "",
    defaultLabel: "Chat with us",
    defaultMessage: "Hi, I need some help.",
    position: "bottom-left" as const,
  },

  navbar: {
    isEnabled: true,
    backgroundColor: "#FFFFFF",
    textColor: "#1F2937",
    activeTextColor: "#1F5C45",
    hoverBackgroundColor: "#E8F1EC",
    borderColor: "#E5E7EB",

    logo: undefined,

    items: [],
  },

  homepage: {
    isEnabled: true,
    sections: [],
  },

  footer: {
    isEnabled: true,
    columns: [],
    copyrightText: "© Niroola. All rights reserved.",
  },

  theme: {
    primaryColor: "#E86A17",
    secondaryColor: "#121212",
    accentColor: "#F4E2D8",
    backgroundColor: "#FAFAFA",
    textColor: "#222222",
    buttonColor: "#E86A17",
  },
};

/* -------------------------------------------------------------------------- */
/* HOMEPAGE SECTION KEYS                                                      */
/* -------------------------------------------------------------------------- */

const HOMEPAGE_SECTION_KEYS: HomepageSectionKey[] = [
  "hero",
  "categories",
  "featured_products",
  "promo_banner",
  "best_sellers",
  "brands",
  "bundles",
  "new_arrivals",
  "newsletter",
];

function isHomepageSectionKey(key: string | undefined): key is HomepageSectionKey {
  return !!key && HOMEPAGE_SECTION_KEYS.includes(key as HomepageSectionKey);
}

/* -------------------------------------------------------------------------- */
/* FETCH STOREFRONT SETTINGS                                                  */
/* -------------------------------------------------------------------------- */

async function getStorefrontSettings() {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!apiUrl) {
      return defaultStorefrontSettings;
    }

    const response = await fetch(`${apiUrl}/storefront-settings`, {
      cache: "no-store",
    });

    if (!response.ok) {
      return defaultStorefrontSettings;
    }

    const result = (await response.json()) as StorefrontSettingsResponse;

    /* ---------------------------------------------------------------------- */
    /* NAVBAR ITEMS                                                           */
    /* ---------------------------------------------------------------------- */

    const navbarItems =
      result.data?.navbar?.items?.map((item) => ({
        _id: item._id,
        label: item.label ?? "",
        href: item.href ?? "#",
        isVisible: item.isVisible ?? true,
        sortOrder: item.sortOrder ?? 0,
        openInNewTab: item.openInNewTab ?? false,
      })) ?? [];

    /* ---------------------------------------------------------------------- */
    /* HOMEPAGE SECTIONS                                                      */
    /* ---------------------------------------------------------------------- */

    const homepageSections =
      result.data?.homepage?.sections
        ?.filter((section) => isHomepageSectionKey(section.key))
        .map((section) => ({
          _id: section._id,

          key: section.key as HomepageSectionKey,

          isVisible: section.isVisible ?? true,

          sortOrder: section.sortOrder ?? 0,

          content: section.content
            ? {
                heading: section.content.heading,
                subHeading: section.content.subHeading,
                description: section.content.description,
              }
            : undefined,

          appearance: section.appearance
            ? {
                backgroundColor: section.appearance.backgroundColor,

                textColor: section.appearance.textColor,

                headingColor: section.appearance.headingColor,

                borderColor: section.appearance.borderColor,

                borderWidth: section.appearance.borderWidth,

                borderRadius: section.appearance.borderRadius,
              }
            : undefined,

          typography: section.typography
            ? {
                headingSize: section.typography.headingSize,

                headingWeight: section.typography.headingWeight as
                  "400" | "500" | "600" | "700" | "800" | "900" | undefined,

                headingAlign: section.typography.headingAlign,

                subHeadingSize: section.typography.subHeadingSize,

                subHeadingWeight: section.typography.subHeadingWeight as
                  "400" | "500" | "600" | "700" | "800" | undefined,

                bodySize: section.typography.bodySize,

                bodyWeight: section.typography.bodyWeight as
                  "400" | "500" | "600" | "700" | undefined,

                bodyAlign: section.typography.bodyAlign,

                lineHeight: section.typography.lineHeight,
              }
            : undefined,
        })) ?? [];

    /* ---------------------------------------------------------------------- */
    /* FOOTER COLUMNS                                                         */
    /* ---------------------------------------------------------------------- */

    const footerColumns =
      result.data?.footer?.columns?.map((column) => ({
        title: column.title ?? "",

        isVisible: column.isVisible ?? true,

        sortOrder: column.sortOrder ?? 0,

        links:
          column.links?.map((link) => ({
            label: link.label ?? "",
            href: link.href ?? "#",
            isVisible: link.isVisible ?? true,
            sortOrder: link.sortOrder ?? 0,
            openInNewTab: link.openInNewTab ?? false,
          })) ?? [],
      })) ?? [];

    /* ---------------------------------------------------------------------- */
    /* FINAL SETTINGS OBJECT                                                   */
    /* ---------------------------------------------------------------------- */

    return {
      general: {
        ...defaultStorefrontSettings.general,

        ...result.data?.general,

        announcementBar: {
          ...defaultStorefrontSettings.general.announcementBar,

          ...result.data?.general?.announcementBar,
        },
      },

      /* -------------------------------------------------------------------- */
      /* FAVICON                                                               */
      /* -------------------------------------------------------------------- */

      favicon: {
        mediaId: result.data?.favicon?.mediaId ?? defaultStorefrontSettings.favicon.mediaId,

        url: result.data?.favicon?.url ?? defaultStorefrontSettings.favicon.url,

        publicId: result.data?.favicon?.publicId ?? defaultStorefrontSettings.favicon.publicId,
      },

      /* -------------------------------------------------------------------- */
      /* NAVBAR                                                               */
      /* -------------------------------------------------------------------- */

      navbar: {
        ...defaultStorefrontSettings.navbar,

        ...result.data?.navbar,

        backgroundColor:
          result.data?.navbar?.backgroundColor ?? defaultStorefrontSettings.navbar.backgroundColor,

        textColor: result.data?.navbar?.textColor ?? defaultStorefrontSettings.navbar.textColor,

        activeTextColor:
          result.data?.navbar?.activeTextColor ?? defaultStorefrontSettings.navbar.activeTextColor,

        hoverBackgroundColor:
          result.data?.navbar?.hoverBackgroundColor ??
          defaultStorefrontSettings.navbar.hoverBackgroundColor,

        borderColor:
          result.data?.navbar?.borderColor ?? defaultStorefrontSettings.navbar.borderColor,

        logo: result.data?.navbar?.logo
          ? {
              mediaId: result.data.navbar.logo.mediaId ?? "",

              url: result.data.navbar.logo.url ?? "",

              publicId: result.data.navbar.logo.publicId ?? "",

              alt: result.data.navbar.logo.alt,
            }
          : undefined,

        items: navbarItems,
      },

      /* -------------------------------------------------------------------- */
      /* WHATSAPP                                                             */
      /* -------------------------------------------------------------------- */

      whatsapp: {
        ...defaultStorefrontSettings.whatsapp,

        ...result.data?.whatsapp,

        isEnabled: result.data?.whatsapp?.isEnabled ?? defaultStorefrontSettings.whatsapp.isEnabled,

        phoneNumber:
          result.data?.whatsapp?.phoneNumber ?? defaultStorefrontSettings.whatsapp.phoneNumber,

        defaultLabel:
          result.data?.whatsapp?.defaultLabel ?? defaultStorefrontSettings.whatsapp.defaultLabel,

        defaultMessage:
          result.data?.whatsapp?.defaultMessage ??
          defaultStorefrontSettings.whatsapp.defaultMessage,

        position: result.data?.whatsapp?.position ?? defaultStorefrontSettings.whatsapp.position,
      },

      /* -------------------------------------------------------------------- */
      /* HOMEPAGE                                                             */
      /* -------------------------------------------------------------------- */

      homepage: {
        ...defaultStorefrontSettings.homepage,

        ...result.data?.homepage,

        sections: homepageSections,
      },

      /* -------------------------------------------------------------------- */
      /* FOOTER                                                               */
      /* -------------------------------------------------------------------- */

      footer: {
        ...defaultStorefrontSettings.footer,

        ...result.data?.footer,

        columns: footerColumns,
      },

      /* -------------------------------------------------------------------- */
      /* THEME                                                                */
      /* -------------------------------------------------------------------- */

      theme: {
        ...defaultStorefrontSettings.theme,

        ...result.data?.theme,
      },
    };
  } catch (error) {
    console.error("FAILED TO FETCH STOREFRONT SETTINGS:", error);

    return defaultStorefrontSettings;
  }
}

/* -------------------------------------------------------------------------- */
/* DYNAMIC METADATA                                                           */
/* -------------------------------------------------------------------------- */

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStorefrontSettings();

  const storeName = settings.general.storeName || "Niroola";

  const tagline = settings.general.tagline || "Discover beauty and cosmetics products at Niroola.";

  const favicon = settings.favicon?.url || "/favicon.ico";

  return {
    metadataBase: new URL(siteUrl),

    title: {
      default: `${storeName} | Beauty & Cosmetics`,
      template: `%s | ${storeName}`,
    },

    description: tagline,

    alternates: {
      canonical: "/",
    },

    robots: {
      index: true,
      follow: true,

      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },

    /* ---------------------------------------------------------------------- */
    /* DYNAMIC FAVICON                                                        */
    /* ---------------------------------------------------------------------- */

    icons: {
      icon: favicon,
      shortcut: favicon,
      apple: favicon,
    },

    /* ---------------------------------------------------------------------- */
    /* OPEN GRAPH                                                             */
    /* ---------------------------------------------------------------------- */

    openGraph: {
      type: "website",
      locale: "en_US",

      url: siteUrl,

      siteName: storeName,

      title: `${storeName} | Beauty & Cosmetics`,

      description: "Discover makeup, skincare, and beauty essentials at Niroola.",

      images: [
        {
          url: "/og-image.jpg",
          width: 1200,
          height: 630,
          alt: `${storeName} Beauty & Cosmetics`,
        },
      ],
    },

    /* ---------------------------------------------------------------------- */
    /* TWITTER                                                                */
    /* ---------------------------------------------------------------------- */

    twitter: {
      card: "summary_large_image",

      title: `${storeName} | Beauty & Cosmetics`,

      description: "Discover makeup, skincare, and beauty essentials at Niroola.",

      images: ["/og-image.jpg"],
    },

    /* ---------------------------------------------------------------------- */
    /* GOOGLE SEARCH CONSOLE                                                  */
    /* ---------------------------------------------------------------------- */

    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    },
  };
}

/* -------------------------------------------------------------------------- */
/* FORCE DYNAMIC                                                             */
/* -------------------------------------------------------------------------- */

export const dynamic = "force-dynamic";

/* -------------------------------------------------------------------------- */
/* ROOT LAYOUT                                                               */
/* -------------------------------------------------------------------------- */

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getStorefrontSettings();

  const theme = settings.theme;

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body
        style={
          {
            "--color-primary": theme.primaryColor,
            "--color-secondary": theme.secondaryColor,
            "--color-accent": theme.accentColor,
            "--color-background": theme.backgroundColor,
            "--color-text": theme.textColor,
            "--color-button": theme.buttonColor,

            "--color-primary-hover": "#C85000",
          } as React.CSSProperties
        }
      >
        <StorefrontSettingsProvider settings={settings}>
          <ToastProvider />

          <ModalProvider>
            <ReduxProvider>
              <GoogleAuthProvider>
                <AuthProviderWrapper>{children}</AuthProviderWrapper>
              </GoogleAuthProvider>
            </ReduxProvider>
          </ModalProvider>
        </StorefrontSettingsProvider>
      </body>
    </html>
  );
}
