"use client";

import { createContext, useContext } from "react";

/* -------------------------------------------------------------------------- */
/* Navbar                                                                     */
/* -------------------------------------------------------------------------- */

interface StorefrontNavbarItem {
  _id?: string;
  label: string;
  href: string;
  isVisible: boolean;
  sortOrder: number;
  openInNewTab: boolean;
}

export interface StorefrontNavbarLogo {
  mediaId: string;
  url: string;
  publicId: string;
  alt?: string;
}

/* -------------------------------------------------------------------------- */
/* Favicon                                                                    */
/* -------------------------------------------------------------------------- */

export interface StorefrontFavicon {
  mediaId: string;
  url: string;
  publicId: string;
}

/* -------------------------------------------------------------------------- */
/* Homepage                                                                   */
/* -------------------------------------------------------------------------- */

export type HomepageSectionKey =
  | "hero"
  | "categories"
  | "featured_products"
  | "promo_banner"
  | "best_sellers"
  | "brands"
  | "bundles"
  | "new_arrivals"
  | "newsletter";

export type TextAlign = "left" | "center" | "right";

export type HeadingWeight = "400" | "500" | "600" | "700" | "800" | "900";

export type SubHeadingWeight = "400" | "500" | "600" | "700" | "800";

export type BodyWeight = "400" | "500" | "600" | "700";

export interface HomepageSectionContent {
  heading?: string;
  subHeading?: string;
  description?: string;
}

export interface HomepageSectionAppearance {
  backgroundColor?: string;
  textColor?: string;
  headingColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
}

export interface HomepageSectionTypography {
  headingSize?: number;
  headingWeight?: HeadingWeight;
  headingAlign?: TextAlign;
  subHeadingSize?: number;
  subHeadingWeight?: SubHeadingWeight;
  bodySize?: number;
  bodyWeight?: BodyWeight;
  bodyAlign?: TextAlign;
  lineHeight?: number;
}

export interface StorefrontHomepageSection {
  _id?: string;
  key: HomepageSectionKey;
  isVisible: boolean;
  sortOrder: number;
  content?: HomepageSectionContent;
  appearance?: HomepageSectionAppearance;
  typography?: HomepageSectionTypography;
}

/* -------------------------------------------------------------------------- */
/* WhatsApp                                                                   */
/* -------------------------------------------------------------------------- */

interface StorefrontWhatsAppSettings {
  isEnabled: boolean;
  phoneNumber?: string;
  defaultLabel: string;
  defaultMessage: string;
  position: "bottom-left" | "bottom-right";
}

/* -------------------------------------------------------------------------- */
/* Storefront Settings                                                        */
/* -------------------------------------------------------------------------- */

interface StorefrontSettings {
  general: {
    storeName: string;
    tagline: string;
    isStorefrontEnabled: boolean;
    announcementBar: {
      isEnabled: boolean;
      message: string;
      href: string;
    };
  };

  navbar: {
    isEnabled: boolean;
    backgroundColor: string;
    textColor: string;
    activeTextColor: string;
    hoverBackgroundColor: string;
    borderColor: string;
    logo?: StorefrontNavbarLogo;
    items: StorefrontNavbarItem[];
  };

  favicon?: StorefrontFavicon;

  whatsapp?: StorefrontWhatsAppSettings;

  homepage: {
    isEnabled: boolean;
    sections: StorefrontHomepageSection[];
  };

  footer: {
    isEnabled: boolean;
    columns: Array<{
      title: string;
      isVisible: boolean;
      sortOrder: number;
      links: Array<{
        label: string;
        href: string;
        isVisible: boolean;
        sortOrder: number;
        openInNewTab: boolean;
      }>;
    }>;
    copyrightText: string;
  };

  theme: {
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    backgroundColor: string;
    textColor: string;
    buttonColor: string;
  };
}

/* -------------------------------------------------------------------------- */
/* Context                                                                    */
/* -------------------------------------------------------------------------- */

const StorefrontSettingsContext = createContext<StorefrontSettings | null>(null);

/* -------------------------------------------------------------------------- */
/* Provider Props                                                             */
/* -------------------------------------------------------------------------- */

interface StorefrontSettingsProviderProps {
  settings: StorefrontSettings;
  children: React.ReactNode;
}

/* -------------------------------------------------------------------------- */
/* Provider                                                                   */
/* -------------------------------------------------------------------------- */

export default function StorefrontSettingsProvider({
  settings,
  children,
}: StorefrontSettingsProviderProps) {
  return (
    <StorefrontSettingsContext.Provider value={settings}>
      {children}
    </StorefrontSettingsContext.Provider>
  );
}

/* -------------------------------------------------------------------------- */
/* Hook                                                                       */
/* -------------------------------------------------------------------------- */

export function useStorefrontSettings() {
  const settings = useContext(StorefrontSettingsContext);

  if (!settings) {
    throw new Error("useStorefrontSettings must be used inside StorefrontSettingsProvider");
  }

  return settings;
}
