export type AppearanceTargetType =
  | 'product'
  | 'banner'
  | 'bundle'
  | 'category'
  | 'brand';

export type AppearanceOverrideTargetType =
  AppearanceTargetType;

/*
 * ============================================================
 * COMMON
 * ============================================================
 */

export type Nullable<T> = T | null;

export type AppearanceColor =
  | string
  | 'transparent';

/*
 * ============================================================
 * PRODUCT CARD STYLE
 * ============================================================
 */

export interface ProductCardAppearanceStyle {
  cardBackgroundColor?: Nullable<string>;
  cardBorderColor?: Nullable<AppearanceColor>;
  titleColor?: Nullable<string>;
  descriptionColor?: Nullable<string>;
  priceColor?: Nullable<string>;
  discountPriceColor?: Nullable<string>;
  badgeBackgroundColor?: Nullable<string>;
  badgeTextColor?: Nullable<string>;
  buttonBackgroundColor?: Nullable<string>;
  buttonTextColor?: Nullable<string>;
}

/*
 * ============================================================
 * PRODUCT DETAILS STYLE
 * ============================================================
 */

export interface ProductDetailsAppearanceStyle {
  backgroundColor?: Nullable<string>;
  titleColor?: Nullable<string>;
  descriptionColor?: Nullable<string>;
  priceColor?: Nullable<string>;
  discountPriceColor?: Nullable<string>;
  buttonBackgroundColor?: Nullable<string>;
  buttonTextColor?: Nullable<string>;
}

/*
 * ============================================================
 * PRODUCT STYLE
 * ============================================================
 */

export interface ProductAppearanceStyle {
  card?: ProductCardAppearanceStyle;
  details?: ProductDetailsAppearanceStyle;
}

/*
 * ============================================================
 * BANNER STYLE
 * ============================================================
 */

export interface BannerAppearanceStyle {
  overlayColor?: Nullable<string>;
  overlayOpacity?: Nullable<number>;
  headingColor?: Nullable<string>;
  descriptionColor?: Nullable<string>;
  buttonBackgroundColor?: Nullable<string>;
  buttonTextColor?: Nullable<string>;
  buttonBorderColor?: Nullable<AppearanceColor>;
}

/*
 * ============================================================
 * BUNDLE STYLE
 * ============================================================
 */

export interface BundleAppearanceStyle {
  cardBackgroundColor?: Nullable<string>;
  cardBorderColor?: Nullable<AppearanceColor>;
  titleColor?: Nullable<string>;
  descriptionColor?: Nullable<string>;
  priceColor?: Nullable<string>;
  discountPriceColor?: Nullable<string>;
  buttonBackgroundColor?: Nullable<string>;
  buttonTextColor?: Nullable<string>;
}

/*
 * ============================================================
 * CATEGORY STYLE
 * ============================================================
 */

export interface CategoryAppearanceStyle {
  cardBackgroundColor?: Nullable<string>;
  cardBorderColor?: Nullable<AppearanceColor>;
  titleColor?: Nullable<string>;
  descriptionColor?: Nullable<string>;
  overlayColor?: Nullable<string>;
  overlayOpacity?: Nullable<number>;
}

/*
 * ============================================================
 * BRAND STYLE
 * ============================================================
 *
 * Brand storefront representation:
 * - Logo
 * - Name
 * - Description
 *
 * Brand does not use category-style overlay controls.
 * ============================================================
 */

export interface BrandAppearanceStyle {
  cardBackgroundColor?: Nullable<string>;
  cardBorderColor?: Nullable<AppearanceColor>;
  titleColor?: Nullable<string>;
  descriptionColor?: Nullable<string>;
  logoBackgroundColor?: Nullable<string>;
}

/*
 * ============================================================
 * STYLE ROOT
 * ============================================================
 */

export interface AppearanceOverrideStyles {
  product?: ProductAppearanceStyle;
  banner?: BannerAppearanceStyle;
  bundle?: BundleAppearanceStyle;
  category?: CategoryAppearanceStyle;
  brand?: BrandAppearanceStyle;
}

/*
 * ============================================================
 * APPEARANCE OVERRIDE
 * ============================================================
 */

export interface AppearanceOverride {
  _id: string;
  targetType: AppearanceTargetType;
  targetId: string;
  styles: AppearanceOverrideStyles;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/*
 * ============================================================
 * API RESPONSES
 * ============================================================
 */

export interface AppearanceOverrideResponse {
  success: boolean;
  data: AppearanceOverride | null;
}

export interface AppearanceOverrideMutationResponse {
  success: boolean;
  message: string;
  data: AppearanceOverride;
}

export interface DeleteAppearanceOverrideResponse {
  success: boolean;
  message: string;
}

/*
 * ============================================================
 * CREATE
 * ============================================================
 */

export interface CreateAppearanceOverrideInput {
  targetType: AppearanceTargetType;
  targetId: string;
  styles: AppearanceOverrideStyles;
  isActive?: boolean;
}

/*
 * ============================================================
 * UPDATE
 * ============================================================
 */

export interface UpdateAppearanceOverrideInput {
  targetType: AppearanceTargetType;
  targetId: string;
  styles?: AppearanceOverrideStyles;
  isActive?: boolean;
}

/*
 * ============================================================
 * SEARCH
 * ============================================================
 *
 * The backend returns different entity shapes depending
 * on targetType.
 * ============================================================
 */

export interface ProductAppearanceTarget {
  _id: string;
  name: string;
  slug: string;
  status: string;
  images?: unknown;
}

export interface BannerAppearanceTarget {
  _id: string;
  title: string;
  slug: string;
  placement?: string;
  isActive: boolean;
  desktopImage?: unknown;
}

export interface BundleAppearanceTarget {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  status: string;
  images?: unknown;
  sellingPrice?: number;
  regularPrice?: number;
}

export interface CategoryAppearanceTarget {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: unknown;
  isActive: boolean;
}

export interface BrandAppearanceTarget {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  logo?: unknown;
  isActive: boolean;
}

export interface SearchAppearanceTargetBase {
  _id: string;
}

export type SearchAppearanceTarget =
  | ProductAppearanceTarget
  | BannerAppearanceTarget
  | BundleAppearanceTarget
  | CategoryAppearanceTarget
  | BrandAppearanceTarget;

export interface SearchAppearanceTargetsResponse {
  success: boolean;
  data: SearchAppearanceTarget[];
}

export interface SearchAppearanceTargetsQuery {
  targetType: AppearanceTargetType;
  search?: string;
  limit?: number;
}