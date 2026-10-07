'use client';

import { useState } from 'react';

import { useGetAdminStorefrontSettingsQuery } from '../api/storefrontSettingsApi';

import AppearanceOverrideSettings from './AppearanceOverrideSettings';
import FaviconSettings from './FaviconSettings';
import FooterSettings from './FooterSettings';
import GeneralSettings from './GeneralSettings';
import HomepageSettings from './HomepageSettings';
import NavbarSettings from './NavbarSettings';
import OrderSettings from './OrderSettings';
import StorefrontTabs from './StorefrontTabs';
import ThemeSettings from './ThemeSettings';
import WhatsAppSettings from './WhatsAppSettings';

type StorefrontSection =
  | 'general'
  | 'order'
  | 'navbar'
  | 'favicon'
  | 'whatsapp'
  | 'homepage'
  | 'footer'
  | 'theme'
  | 'appearance';

export default function StorefrontPageContent() {
  const [activeSection, setActiveSection] = useState<StorefrontSection>('general');

  const { data, isLoading, isError } = useGetAdminStorefrontSettingsQuery();

  const settings = data?.data;

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-sm text-[#64748B]">Loading storefront settings...</div>
      </div>
    );
  }

  if (isError || !settings) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="rounded-xl border border-[#F0D5D2] bg-[#FDF7F6] px-6 py-5 text-center">
          <p className="text-sm font-semibold text-[#B9827D]">
            Failed to load storefront settings.
          </p>

          <p className="mt-1 text-xs text-[#64748B]">Please try again later.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-semibold text-[#164536]">Storefront</h1>

        <p className="mt-1 text-sm text-[#64748B]">
          Manage your customer storefront appearance and layout.
        </p>
      </div>

      {/* Tabs */}
      <StorefrontTabs activeSection={activeSection} onSectionChange={setActiveSection} />

      {/* Content */}
      {activeSection === 'general' && <GeneralSettings settings={settings} />}

      {activeSection === 'order' && <OrderSettings settings={settings} />}

      {activeSection === 'navbar' && <NavbarSettings settings={settings} />}

      {activeSection === 'favicon' && <FaviconSettings settings={settings} />}

      {activeSection === 'whatsapp' && <WhatsAppSettings settings={settings} />}

      {activeSection === 'homepage' && <HomepageSettings settings={settings} />}

      {activeSection === 'footer' && <FooterSettings settings={settings} />}

      {activeSection === 'theme' && <ThemeSettings settings={settings} />}

      {activeSection === 'appearance' && <AppearanceOverrideSettings />}
    </div>
  );
}
