import type { Metadata } from "next";
import StorefrontSettingsProvider from "@/providers/StorefrontSettingsProvider";
import GoogleAuthProvider from "@/features/auth/components/GoogleAuthProvider";
import AuthProviderWrapper from "@/features/auth/context/AuthProviderWrapper";
import ToastProvider from "@/components/ui/toast/ToastProvider";
import ReduxProvider from "@/providers/ReduxProvider";
import ModalProvider from "@/components/ui/modal/ModalProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Niroola",
  description: "Professional Cosmetics E-commerce Platform",
};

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

    navbar?: {
      isEnabled?: boolean;
      items?: Array<{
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
        key?: string;
        isVisible?: boolean;
        sortOrder?: number;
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

  navbar: {
    isEnabled: true,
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

    const navbarItems =
      result.data?.navbar?.items?.map((item) => ({
        label: item.label ?? "",
        href: item.href ?? "#",
        isVisible: item.isVisible ?? true,
        sortOrder: item.sortOrder ?? 0,
        openInNewTab: item.openInNewTab ?? false,
      })) ?? [];

    const homepageSections =
      result.data?.homepage?.sections?.map((section) => ({
        key: section.key ?? "",
        isVisible: section.isVisible ?? true,
        sortOrder: section.sortOrder ?? 0,
      })) ?? [];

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

    return {
      general: {
        ...defaultStorefrontSettings.general,
        ...result.data?.general,

        announcementBar: {
          ...defaultStorefrontSettings.general.announcementBar,
          ...result.data?.general?.announcementBar,
        },
      },

      navbar: {
        ...defaultStorefrontSettings.navbar,
        ...result.data?.navbar,
        items: navbarItems,
      },

      homepage: {
        ...defaultStorefrontSettings.homepage,
        ...result.data?.homepage,
        sections: homepageSections,
      },

      footer: {
        ...defaultStorefrontSettings.footer,
        ...result.data?.footer,
        columns: footerColumns,
      },

      theme: {
        ...defaultStorefrontSettings.theme,
        ...result.data?.theme,
      },
    };
  } catch {
    return defaultStorefrontSettings;
  }
}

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
