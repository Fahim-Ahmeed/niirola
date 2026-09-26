
export type HomepageSectionKey =
  | 'hero'
  | 'categories'
  | 'featured_products'
  | 'promo_banner'
  | 'best_sellers'
  | 'brands'
  | 'bundles'
  | 'new_arrivals'
  | 'newsletter';

export interface StorefrontNavbarItem {
  _id?: string;
  label: string;
  href: string;
  isVisible: boolean;
  sortOrder: number;
  openInNewTab: boolean;
}

export interface StorefrontFooterLink {
  _id?: string;
  label: string;
  href: string;
  isVisible: boolean;
  sortOrder: number;
  openInNewTab: boolean;
}

export interface StorefrontFooterColumn {
  _id?: string;
  title: string;
  isVisible: boolean;
  sortOrder: number;
  links: StorefrontFooterLink[];
}

export interface StorefrontHomepageSection {
  key: HomepageSectionKey;
  isVisible: boolean;
  sortOrder: number;
}

export interface StorefrontAnnouncementBar {
  isEnabled: boolean;
  message?: string;
  href?: string;
}

export interface StorefrontGeneralSettings {
  storeName: string;
  tagline?: string;
  announcementBar?: StorefrontAnnouncementBar;
  isStorefrontEnabled: boolean;
}

export interface StorefrontNavbarSettings {
  isEnabled: boolean;
  items: StorefrontNavbarItem[];
}

export interface StorefrontHomepageSettings {
  isEnabled: boolean;
  sections: StorefrontHomepageSection[];
}

export interface StorefrontFooterSettings {
  isEnabled: boolean;
  columns: StorefrontFooterColumn[];
  copyrightText?: string;
}

export interface StorefrontThemeSettings {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  buttonColor: string;
}

export interface StorefrontSettings {
  _id: string;
  general: StorefrontGeneralSettings;
  navbar: StorefrontNavbarSettings;
  homepage: StorefrontHomepageSettings;
  footer: StorefrontFooterSettings;
  theme: StorefrontThemeSettings;
  createdAt: string;
  updatedAt: string;
}

export interface StorefrontSettingsResponse {
  success: boolean;
  data: StorefrontSettings;
}

export interface UpdateStorefrontSettingsInput {
  general?: Partial<StorefrontGeneralSettings>;
  navbar?: Partial<StorefrontNavbarSettings>;
  homepage?: Partial<StorefrontHomepageSettings>;
  footer?: Partial<StorefrontFooterSettings>;
  theme?: Partial<StorefrontThemeSettings>;
}

