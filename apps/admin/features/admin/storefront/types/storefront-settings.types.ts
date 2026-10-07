/*
 * ============================================================
 * HOMEPAGE
 * ============================================================
 */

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

export type TextAlign =
  | 'left'
  | 'center'
  | 'right';

export type HeadingWeight =
  | '400'
  | '500'
  | '600'
  | '700'
  | '800'
  | '900';

export type SubHeadingWeight =
  | '400'
  | '500'
  | '600'
  | '700'
  | '800';

export type BodyWeight =
  | '400'
  | '500'
  | '600'
  | '700';

/*
 * ============================================================
 * NAVBAR
 * ============================================================
 */

export interface StorefrontNavbarLogo {
  mediaId: string;
  url: string;
  publicId: string;
  alt?: string;
}

export interface StorefrontNavbarItem {
  _id?: string;
  label: string;
  href: string;
  isVisible: boolean;
  sortOrder: number;
  openInNewTab: boolean;
}

export interface StorefrontNavbarSettings {
  isEnabled: boolean;

  backgroundColor: string;
  textColor: string;
  activeTextColor: string;
  hoverBackgroundColor: string;
  borderColor: string;

  logo?: StorefrontNavbarLogo;

  items: StorefrontNavbarItem[];
}

/*
 * ============================================================
 * FAVICON
 * ============================================================
 */

export interface StorefrontFavicon {
  mediaId: string;
  url: string;
  publicId: string;
}

/*
 * ============================================================
 * WHATSAPP
 * ============================================================
 */

export type StorefrontWhatsAppPosition =
  | 'bottom-left'
  | 'bottom-right';

export interface StorefrontWhatsAppSettings {
  isEnabled: boolean;
  phoneNumber?: string;
  defaultLabel: string;
  defaultMessage: string;
  position: StorefrontWhatsAppPosition;
}

/*
 * ============================================================
 * HOMEPAGE
 * ============================================================
 */

export interface StorefrontHomepageSectionContent {
  heading?: string;
  subHeading?: string;
  description?: string;
}

export interface StorefrontHomepageSectionAppearance {
  backgroundColor?: string;
  textColor?: string;
  headingColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
}

export interface StorefrontHomepageSectionTypography {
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
  key: HomepageSectionKey;
  isVisible: boolean;
  sortOrder: number;

  content?: StorefrontHomepageSectionContent;
  appearance?: StorefrontHomepageSectionAppearance;
  typography?: StorefrontHomepageSectionTypography;
}

export interface StorefrontHomepageSettings {
  isEnabled: boolean;
  sections: StorefrontHomepageSection[];
}

/*
 * ============================================================
 * ANNOUNCEMENT
 * ============================================================
 */

export interface StorefrontAnnouncementBar {
  isEnabled: boolean;
  message?: string;
  href?: string;
}

/*
 * ============================================================
 * GENERAL
 * ============================================================
 */

export interface StorefrontGeneralSettings {
  storeName: string;
  tagline?: string;

  announcementBar?: StorefrontAnnouncementBar;

  isStorefrontEnabled: boolean;
}

/*
 * ============================================================
 * ORDER SETTINGS
 * ============================================================
 */

export type CODConfirmationMode = 'AUTO' | 'MANUAL';

export interface StorefrontOrderSettings {
  codConfirmationMode: CODConfirmationMode;
}

/*
 * ============================================================
 * FOOTER
 * ============================================================
 */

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

export interface StorefrontFooterSettings {
  isEnabled: boolean;
  columns: StorefrontFooterColumn[];
  copyrightText?: string;
}

/*
 * ============================================================
 * COMPONENT DEFAULTS
 * ============================================================
 */

export interface ProductComponentDefault {
  cardBackgroundColor?: string;
  cardBorderColor?: string;
  titleColor?: string;
  descriptionColor?: string;
  priceColor?: string;
  discountPriceColor?: string;
  badgeBackgroundColor?: string;
  badgeTextColor?: string;
  buttonBackgroundColor?: string;
  buttonTextColor?: string;
}

export interface BannerComponentDefault {
  overlayColor?: string;
  overlayOpacity?: number;
  headingColor?: string;
  descriptionColor?: string;
  buttonBackgroundColor?: string;
  buttonTextColor?: string;
  buttonBorderColor?: string;
}

export interface BundleComponentDefault {
  cardBackgroundColor?: string;
  cardBorderColor?: string;
  titleColor?: string;
  descriptionColor?: string;
  priceColor?: string;
  discountPriceColor?: string;
  buttonBackgroundColor?: string;
  buttonTextColor?: string;
}

export interface CategoryComponentDefault {
  cardBackgroundColor?: string;
  cardBorderColor?: string;
  titleColor?: string;
  descriptionColor?: string;
  overlayColor?: string;
  overlayOpacity?: number;
}

export interface StorefrontComponentDefaults {
  product?: ProductComponentDefault;
  banner?: BannerComponentDefault;
  bundle?: BundleComponentDefault;
  category?: CategoryComponentDefault;
}

/*
 * ============================================================
 * THEME
 * ============================================================
 */

export interface StorefrontThemeSettings {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  buttonColor: string;

  componentDefaults?: StorefrontComponentDefaults;
}

/*
 * ============================================================
 * FULL SETTINGS
 * ============================================================
 */

export interface StorefrontSettings {
  _id: string;

  general: StorefrontGeneralSettings;

  orderSettings: StorefrontOrderSettings;

  navbar: StorefrontNavbarSettings;
  favicon?: StorefrontFavicon;
  whatsapp?: StorefrontWhatsAppSettings;
  homepage: StorefrontHomepageSettings;

  footer: StorefrontFooterSettings;

  theme: StorefrontThemeSettings;

  createdAt: string;
  updatedAt: string;
}

/*
 * ============================================================
 * API RESPONSE
 * ============================================================
 */

export interface StorefrontSettingsResponse {
  success: boolean;
  data: StorefrontSettings;
}

/*
 * ============================================================
 * UPDATE INPUT
 * ============================================================
 */

export interface UpdateStorefrontSettingsInput {
  general?: Partial<StorefrontGeneralSettings>;

  orderSettings?: Partial<StorefrontOrderSettings>;

  navbar?: Partial<StorefrontNavbarSettings>;
  favicon?: StorefrontFavicon | null;
  whatsapp?: StorefrontWhatsAppSettings;
  homepage?: Partial<StorefrontHomepageSettings>;

  footer?: Partial<StorefrontFooterSettings>;

  theme?: Partial<StorefrontThemeSettings>;
}