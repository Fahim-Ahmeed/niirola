"use client";

import { createContext, useContext } from "react";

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
    items: Array<{
      label: string;
      href: string;
      isVisible: boolean;
      sortOrder: number;
      openInNewTab: boolean;
    }>;
  };

  homepage: {
    isEnabled: boolean;
    sections: Array<{
      key: string;
      isVisible: boolean;
      sortOrder: number;
    }>;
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

const StorefrontSettingsContext = createContext<StorefrontSettings | null>(null);

interface StorefrontSettingsProviderProps {
  settings: StorefrontSettings;
  children: React.ReactNode;
}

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

export function useStorefrontSettings() {
  const settings = useContext(StorefrontSettingsContext);

  if (!settings) {
    throw new Error("useStorefrontSettings must be used inside StorefrontSettingsProvider");
  }

  return settings;
}
