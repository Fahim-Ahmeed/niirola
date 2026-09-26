
import StorefrontSettings from '../models/storefront-settings.model';

import type {
  StorefrontSettingsCreateInput,
  StorefrontSettingsUpdateInput,
} from '../validators/storefront-settings.validator';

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

const DEFAULT_SETTINGS = {
  general: {
    storeName: 'Niirola',
    tagline: 'Beauty made simple.',
    announcementBar: {
      isEnabled: false,
      message: '',
      href: '',
    },
    isStorefrontEnabled: true,
  },

  navbar: {
    isEnabled: true,
    items: DEFAULT_NAVBAR_ITEMS,
  },

  homepage: {
    isEnabled: true,
    sections: DEFAULT_HOMEPAGE_SECTIONS,
  },

  footer: {
    isEnabled: true,
    columns: DEFAULT_FOOTER_COLUMNS,
    copyrightText: '© Niirola. All rights reserved.',
  },

  theme: {
  primaryColor: '#E86A17',
  secondaryColor: '#121212',
  accentColor: '#F4E2D8',
  backgroundColor: '#FAFAFA',
  textColor: '#222222',
  buttonColor: '#E86A17',
},
};

export const getStorefrontSettings = async () => {
  let settings = await StorefrontSettings.findOne();

  if (!settings) {
    settings = await StorefrontSettings.create(DEFAULT_SETTINGS);
  }

  return settings;
};

export const createStorefrontSettings = async (
  data: StorefrontSettingsCreateInput,
) => {
  const existingSettings = await StorefrontSettings.findOne();

  if (existingSettings) {
    throw new Error('STOREFRONT_SETTINGS_ALREADY_EXISTS');
  }

  return StorefrontSettings.create(data);
};


export const updateStorefrontSettings = async (
  data: StorefrontSettingsUpdateInput,
) => {
  const existingSettings = await getStorefrontSettings();

  const currentSettings = existingSettings.toObject();

  const updateData = {
    general: data.general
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
      : currentSettings.general,

    navbar: data.navbar
      ? {
          ...currentSettings.navbar,
          ...data.navbar,
        }
      : currentSettings.navbar,

    homepage: data.homepage
      ? {
          ...currentSettings.homepage,
          ...data.homepage,
        }
      : currentSettings.homepage,

    footer: data.footer
      ? {
          ...currentSettings.footer,
          ...data.footer,
        }
      : currentSettings.footer,

    theme: data.theme
      ? {
          ...currentSettings.theme,
          ...data.theme,
        }
      : currentSettings.theme,
  };

  const updatedSettings = await StorefrontSettings.findByIdAndUpdate(
    existingSettings._id,
    {
      $set: updateData,
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!updatedSettings) {
    throw new Error('STOREFRONT_SETTINGS_NOT_FOUND');
  }

  return updatedSettings;
};

