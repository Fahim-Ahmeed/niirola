import {
  BarChart3,
  Boxes,
  CreditCard,
  FolderTree,
  Image,
  LayoutDashboard,
  Megaphone,
  Package,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Tags,
  Truck,
  Users,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

export interface AdminNavigationItem {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
}

export interface AdminNavigationGroup {
  label: string;
  items: AdminNavigationItem[];
}

export const ADMIN_NAVIGATION: AdminNavigationGroup[] = [
  {
    label: 'Store',
    items: [
      {
        label: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard,
      },
      {
        label: 'Products',
        href: '/products',
        icon: Package,
      },
      {
        label: 'Bundles',
        href: '/bundles',
        icon: Boxes,
      },
      {
        label: 'Categories',
        href: '/categories',
        icon: FolderTree,
      },
      {
        label: 'Brands',
        href: '/brands',
        icon: Tags,
      },
      {
        label: 'Inventory',
        href: '/inventory',
        icon: BarChart3,
      },
    ],
  },

  {
    label: 'Sales',
    items: [
      {
        label: 'Orders',
        href: '/orders',
        icon: ShoppingBag,
      },
    ],
  },

  {
    label: 'Customers',
    items: [
      {
        label: 'Customers',
        href: '/customers',
        icon: Users,
      },
      {
        label: 'Reviews',
        href: '/reviews',
        icon: Star,
      },
    ],
  },

  {
    label: 'Management',
    items: [
      {
        label: 'Admins',
        href: '/admins',
        icon: ShieldCheck,
      },
    ],
  },

  {
    label: 'Content',
    items: [
      {
        label: 'Banners',
        href: '/banners',
        icon: Megaphone,
      },
      {
        label: 'Media',
        href: '/media',
        icon: Image,
      },
    ],
  },

  {
    label: 'Operations',
    items: [
      {
        label: 'Shipping',
        href: '/shipping',
        icon: Truck,
      },
      {
        label: 'Payments',
        href: '/payments',
        icon: CreditCard,
      },
    ],
  },

  {
    label: 'System',
    items: [
      {
        label: 'Settings',
        href: '/settings',
        icon: Settings,
      },
      {
        label: 'Storefront',
        href: '/storefront',
        icon: Store,
      },
    ],
  },
];
