import StorefrontSettings from '../models/storefront-settings.model';

import type {
  StorefrontSettingsCreateInput,
  StorefrontSettingsUpdateInput,
} from '../validators/storefront-settings.validator';

type WhatsAppPosition = 'bottom-left' | 'bottom-right';

interface DefaultWhatsAppSettings {
  isEnabled: boolean;
  phoneNumber: string;
  defaultLabel: string;
  defaultMessage: string;
  position: WhatsAppPosition;
}
/*
 * ============================================================
 * DEFAULT NAVBAR ITEMS
 * ============================================================
 */

const DEFAULT_NAVBAR_ITEMS = [
  {
    label: 'Home',
    href: '/',
    isVisible: true,
    sortOrder: 0,
    openInNewTab: false,
  },
  {
    label: 'Shop',
    href: '/shop',
    isVisible: true,
    sortOrder: 1,
    openInNewTab: false,
  },
  {
    label: 'Categories',
    href: '/categories',
    isVisible: true,
    sortOrder: 2,
    openInNewTab: false,
  },
  {
    label: 'Brands',
    href: '/brands',
    isVisible: true,
    sortOrder: 3,
    openInNewTab: false,
  },
  {
    label: 'Bundles',
    href: '/bundles',
    isVisible: true,
    sortOrder: 4,
    openInNewTab: false,
  },
];

/*
 * ============================================================
 * DEFAULT HOMEPAGE SECTIONS
 * ============================================================
 */

const DEFAULT_HOMEPAGE_SECTIONS = [
  {
    key: 'hero',
    isVisible: true,
    sortOrder: 0,
  },
  {
    key: 'categories',
    isVisible: true,
    sortOrder: 1,
  },
  {
    key: 'featured_products',
    isVisible: true,
    sortOrder: 2,
  },
  {
    key: 'promo_banner',
    isVisible: true,
    sortOrder: 3,
  },
  {
    key: 'best_sellers',
    isVisible: true,
    sortOrder: 4,
  },
  {
    key: 'brands',
    isVisible: true,
    sortOrder: 5,
  },
  {
    key: 'bundles',
    isVisible: true,
    sortOrder: 6,
  },
  {
    key: 'new_arrivals',
    isVisible: true,
    sortOrder: 7,
  },
  {
    key: 'newsletter',
    isVisible: true,
    sortOrder: 8,
  },
];

/*
 * ============================================================
 * DEFAULT FOOTER
 * ============================================================
 */

const DEFAULT_FOOTER_COLUMNS = [
  {
    title: 'Quick Links',
    isVisible: true,
    sortOrder: 0,
    links: [
      {
        label: 'Home',
        href: '/',
        isVisible: true,
        sortOrder: 0,
        openInNewTab: false,
      },
      {
        label: 'Shop',
        href: '/shop',
        isVisible: true,
        sortOrder: 1,
        openInNewTab: false,
      },
      {
        label: 'Categories',
        href: '/categories',
        isVisible: true,
        sortOrder: 2,
        openInNewTab: false,
      },
    ],
  },

  {
    title: 'Customer Service',
    isVisible: true,
    sortOrder: 1,
    links: [
      {
        label: 'Contact Us',
        href: '/contact',
        isVisible: true,
        sortOrder: 0,
        openInNewTab: false,
      },
      {
        label: 'Shipping',
        href: '/shipping',
        isVisible: true,
        sortOrder: 1,
        openInNewTab: false,
      },
      {
        label: 'FAQ',
        href: '/faq',
        isVisible: true,
        sortOrder: 2,
        openInNewTab: false,
      },
    ],
  },
];

/*
 * ============================================================
 * DEFAULT COMPONENT STYLES
 * ============================================================
 */

const DEFAULT_COMPONENT_DEFAULTS = {
  product: {
    cardBackgroundColor: '#FFFFFF',
    cardBorderColor: '#E5E7EB',
    titleColor: '#222222',
    descriptionColor: '#6B7280',
    priceColor: '#1F5C45',
    discountPriceColor: '#DC2626',
    badgeBackgroundColor: '#DC2626',
    badgeTextColor: '#FFFFFF',
    buttonBackgroundColor: '#1F5C45',
    buttonTextColor: '#FFFFFF',
  },

  banner: {
    overlayColor: '#000000',
    overlayOpacity: 0.25,
    headingColor: '#FFFFFF',
    descriptionColor: '#FFFFFF',
    buttonBackgroundColor: '#1F5C45',
    buttonTextColor: '#FFFFFF',
    buttonBorderColor: 'transparent',
  },

  bundle: {
    cardBackgroundColor: '#FFFFFF',
    cardBorderColor: '#E5E7EB',
    titleColor: '#222222',
    descriptionColor: '#6B7280',
    priceColor: '#1F5C45',
    discountPriceColor: '#DC2626',
    buttonBackgroundColor: '#1F5C45',
    buttonTextColor: '#FFFFFF',
  },

  category: {
    cardBackgroundColor: '#E8F1EC',
    cardBorderColor: '#E5E7EB',
    titleColor: '#164536',
    descriptionColor: '#4B5563',
    overlayColor: '#000000',
    overlayOpacity: 0,
  },
};

const DEFAULT_WHATSAPP_SETTINGS: DefaultWhatsAppSettings = {
  isEnabled: false,
  phoneNumber: '',
  defaultLabel: 'Chat with us',
  defaultMessage: 'Hi, I need some help.',
  position: 'bottom-left',
};
/*
 * ============================================================
 * DEFAULT SETTINGS
 * ============================================================
 */

const DEFAULT_SETTINGS = {
  general: {
    storeName: 'Niroola',

    tagline: 'Beauty made simple.',

    announcementBar: {
      isEnabled: false,
      message: '',
      href: '',
    },

    isStorefrontEnabled: true,
  },
  orderSettings: {
    codConfirmationMode: 'AUTO' as const,
  },
  navbar: {
    isEnabled: true,

    backgroundColor: '#FFFFFF',

    textColor: '#1F2937',

    activeTextColor: '#1F5C45',

    hoverBackgroundColor: '#E8F1EC',

    borderColor: '#E5E7EB',

    items: DEFAULT_NAVBAR_ITEMS,
  },
  favicon: undefined,
   whatsapp:DEFAULT_WHATSAPP_SETTINGS,
  homepage: {
    isEnabled: true,

    sections: DEFAULT_HOMEPAGE_SECTIONS,
  },

  footer: {
    isEnabled: true,

    columns: DEFAULT_FOOTER_COLUMNS,

    copyrightText: '© Niroola. All rights reserved.',
  },

  theme: {
    primaryColor: '#E86A17',

    secondaryColor: '#121212',

    accentColor: '#F4E2D8',

    backgroundColor: '#FAFAFA',

    textColor: '#222222',

    buttonColor: '#E86A17',

    componentDefaults: DEFAULT_COMPONENT_DEFAULTS,
  },
};

/*
 * ============================================================
 * GET SETTINGS
 * ============================================================
 */

export const getStorefrontSettings = async () => {
  let settings = await StorefrontSettings.findOne();

  if (!settings) {
    settings = await StorefrontSettings.create(DEFAULT_SETTINGS);
  }

  return settings;
};

/*
 * ============================================================
 * CREATE SETTINGS
 * ============================================================
 */

export const createStorefrontSettings = async (
  data: StorefrontSettingsCreateInput,
) => {
  const existingSettings = await StorefrontSettings.findOne();

  if (existingSettings) {
    throw new Error('STOREFRONT_SETTINGS_ALREADY_EXISTS');
  }

  return StorefrontSettings.create(data);
};

/*
 * ============================================================
 * UPDATE SETTINGS
 * ============================================================
 */

export const updateStorefrontSettings = async (
  data: StorefrontSettingsUpdateInput,
) => {
  const existingSettings = await getStorefrontSettings();

  const currentSettings = existingSettings.toObject();

  /*
   * ----------------------------------------------------------
   * GENERAL
   * ----------------------------------------------------------
   */

  const general = data.general
    ? {
      ...currentSettings.general,
      ...data.general,

      ...(data.general.announcementBar
        ? {
          announcementBar: {
            ...(currentSettings.general?.announcementBar ?? {}),

            ...data.general.announcementBar,
          },
        }
        : {}),
    }
    : currentSettings.general;
  /*
   * ----------------------------------------------------------
   * ORDER SETTINGS
   * ----------------------------------------------------------
   */

  const orderSettings = data.orderSettings
    ? {
      ...(currentSettings.orderSettings ?? {}),
      ...data.orderSettings,
    }
    : currentSettings.orderSettings;
  /*
   * ----------------------------------------------------------
   * NAVBAR
   * ----------------------------------------------------------
   *
   * Logo is stored as:
   *
   * navbar.logo = {
   *   mediaId,
   *   url,
   *   publicId,
   *   alt
   * }
   *
   * Existing navbar settings are preserved.
   * ----------------------------------------------------------
   */

  const navbar = data.navbar
    ? {
      ...currentSettings.navbar,
      ...data.navbar,

      ...(data.navbar.logo
        ? {
          logo: {
            ...(currentSettings.navbar?.logo ?? {}),
            ...data.navbar.logo,
          },
        }
        : {}),
    }
    : currentSettings.navbar;
  /*
   * ----------------------------------------------------------
   * FAVICON
   * ----------------------------------------------------------
   *
   * Favicon is stored as:
   *
   * favicon = {
   *   mediaId,
   *   url,
   *   publicId
   * }
   *
   * Existing favicon is preserved when no new favicon is sent.
   * ----------------------------------------------------------
   */

  const favicon = data.favicon
    ? {
      ...(currentSettings.favicon ?? {}),
      ...data.favicon,
    }
    : currentSettings.favicon;
      /*
   * ----------------------------------------------------------
   * WHATSAPP
   * ----------------------------------------------------------
   *
   * WhatsApp settings are stored as:
   *
   * whatsapp = {
   *   isEnabled,
   *   phoneNumber,
   *   defaultLabel,
   *   defaultMessage,
   *   position
   * }
   *
   * Existing WhatsApp settings are preserved when
   * only part of the settings is updated.
   * ----------------------------------------------------------
   */

const whatsapp = data.whatsapp
  ? {
      ...(currentSettings.whatsapp ?? {}),
      ...data.whatsapp,
    }
  : currentSettings.whatsapp;
  /*
   * ----------------------------------------------------------
   * HOMEPAGE
   * ----------------------------------------------------------
   *
   * Homepage sections contain nested objects:
   *
   * content
   * appearance
   * typography
   *
   * Build a plain object here instead of assigning a plain
   * array to Mongoose's DocumentArray type.
   * ----------------------------------------------------------
   */

  const homepage = data.homepage
    ? {
      ...currentSettings.homepage,
      ...data.homepage,

      ...(data.homepage.sections
        ? {
          sections: data.homepage.sections.map(
            (incomingSection) => {
              const existingSection =
                currentSettings.homepage?.sections?.find(
                  (currentSection) =>
                    currentSection.key ===
                    incomingSection.key,
                );

              return {
                key: incomingSection.key,

                isVisible:
                  incomingSection.isVisible ??
                  existingSection?.isVisible ??
                  true,

                sortOrder:
                  incomingSection.sortOrder ??
                  existingSection?.sortOrder ??
                  0,

                ...(existingSection?.content ||
                  incomingSection.content
                  ? {
                    content: {
                      ...(existingSection?.content
                        ? {
                          heading:
                            existingSection
                              .content.heading,
                          subHeading:
                            existingSection
                              .content.subHeading,
                          description:
                            existingSection
                              .content.description,
                        }
                        : {}),

                      ...(incomingSection.content ?? {}),
                    },
                  }
                  : {}),

                ...(existingSection?.appearance ||
                  incomingSection.appearance
                  ? {
                    appearance: {
                      ...(existingSection?.appearance
                        ? {
                          backgroundColor:
                            existingSection
                              .appearance
                              .backgroundColor,
                          textColor:
                            existingSection
                              .appearance.textColor,
                          headingColor:
                            existingSection
                              .appearance
                              .headingColor,
                          borderColor:
                            existingSection
                              .appearance.borderColor,
                          borderWidth:
                            existingSection
                              .appearance.borderWidth,
                          borderRadius:
                            existingSection
                              .appearance.borderRadius,
                        }
                        : {}),

                      ...(incomingSection.appearance ?? {}),
                    },
                  }
                  : {}),

                ...(existingSection?.typography ||
                  incomingSection.typography
                  ? {
                    typography: {
                      ...(existingSection?.typography
                        ? {
                          headingSize:
                            existingSection
                              .typography.headingSize,
                          headingWeight:
                            existingSection
                              .typography.headingWeight,
                          headingAlign:
                            existingSection
                              .typography.headingAlign,
                          subHeadingSize:
                            existingSection
                              .typography.subHeadingSize,
                          subHeadingWeight:
                            existingSection
                              .typography.subHeadingWeight,
                          bodySize:
                            existingSection
                              .typography.bodySize,
                          bodyWeight:
                            existingSection
                              .typography.bodyWeight,
                          bodyAlign:
                            existingSection
                              .typography.bodyAlign,
                          lineHeight:
                            existingSection
                              .typography.lineHeight,
                        }
                        : {}),

                      ...(incomingSection.typography ?? {}),
                    },
                  }
                  : {}),
              };
            },
          ),
        }
        : {}),
    }
    : currentSettings.homepage;

  /*
   * ----------------------------------------------------------
   * FOOTER
   * ----------------------------------------------------------
   */

  const footer = data.footer
    ? {
      ...currentSettings.footer,
      ...data.footer,
    }
    : currentSettings.footer;

  /*
   * ----------------------------------------------------------
   * THEME
   * ----------------------------------------------------------
   *
   * componentDefaults is nested one level deeper,
   * therefore merge it separately.
   * ----------------------------------------------------------
   */

  const theme = data.theme
    ? {
      ...currentSettings.theme,
      ...data.theme,

      ...(data.theme.componentDefaults
        ? {
          componentDefaults: {
            ...(currentSettings.theme?.componentDefaults ?? {}),

            ...data.theme.componentDefaults,

            ...(data.theme.componentDefaults.product
              ? {
                product: {
                  ...(currentSettings.theme
                    ?.componentDefaults
                    ?.product ?? {}),

                  ...data.theme.componentDefaults.product,
                },
              }
              : {}),

            ...(data.theme.componentDefaults.banner
              ? {
                banner: {
                  ...(currentSettings.theme
                    ?.componentDefaults
                    ?.banner ?? {}),

                  ...data.theme.componentDefaults.banner,
                },
              }
              : {}),

            ...(data.theme.componentDefaults.bundle
              ? {
                bundle: {
                  ...(currentSettings.theme
                    ?.componentDefaults
                    ?.bundle ?? {}),

                  ...data.theme.componentDefaults.bundle,
                },
              }
              : {}),

            ...(data.theme.componentDefaults.category
              ? {
                category: {
                  ...(currentSettings.theme
                    ?.componentDefaults
                    ?.category ?? {}),

                  ...data.theme.componentDefaults.category,
                },
              }
              : {}),
          },
        }
        : {}),
    }
    : currentSettings.theme;

  /*
   * ----------------------------------------------------------
   * FINAL UPDATE
   * ----------------------------------------------------------
   */

  const updatedSettings =
    await StorefrontSettings.findByIdAndUpdate(
      existingSettings._id,
      {
        $set: {
          general,
          orderSettings,
          navbar,
          favicon,
          homepage,
           whatsapp,
          footer,
          theme,
        },
      },
      {
        returnDocument: 'after',
        runValidators: true,
      },
    );

  if (!updatedSettings) {
    throw new Error(
      'STOREFRONT_SETTINGS_NOT_FOUND',
    );
  }

  return updatedSettings;
};