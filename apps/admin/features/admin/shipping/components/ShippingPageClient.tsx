'use client';

import { useState } from 'react';
import { ClipboardList, MapPinned, PackageCheck, Settings2, Truck } from 'lucide-react';

import ShippingZoneList from './zones/ShippingZoneList';
import ShippingLocationManager from './zones/ShippingLocationManager';
import { ShippingPolicyManager } from './policies/ShippingPolicyManager';
import CourierProviderManager from './couriers/CourierProviderManager';
import ShippingAssignmentSettings from './overview/ShippingAssignmentSettings';

import type { ShippingZone } from '../types/shippingZone.types';

type ShippingTab = 'OVERVIEW' | 'ZONES' | 'POLICIES' | 'RATES' | 'COURIERS' | 'SHIPMENTS';

interface ShippingTabItem {
  id: ShippingTab;
  label: string;
  description: string;
  icon: typeof MapPinned;
  available: boolean;
}

const SHIPPING_TABS: ShippingTabItem[] = [
  {
    id: 'OVERVIEW',
    label: 'Overview',
    description: 'Shipping configuration overview',
    icon: ClipboardList,
    available: true,
  },
  {
    id: 'ZONES',
    label: 'Zones',
    description: 'Customer delivery zones and locations',
    icon: MapPinned,
    available: true,
  },
  {
    id: 'POLICIES',
    label: 'Policies',
    description: 'Free delivery and COD advance',
    icon: Settings2,
    available: true,
  },
  {
    id: 'RATES',
    label: 'Rates',
    description: 'Courier shipping rates',
    icon: PackageCheck,
    available: false,
  },
  {
    id: 'COURIERS',
    label: 'Couriers',
    description: 'Courier providers and selection',
    icon: Truck,
    available: true,
  },
  {
    id: 'SHIPMENTS',
    label: 'Shipments',
    description: 'Shipment and delivery operations',
    icon: PackageCheck,
    available: false,
  },
];

export default function ShippingPageClient() {
  const [activeTab, setActiveTab] = useState<ShippingTab>('OVERVIEW');

  const [managingZone, setManagingZone] = useState<ShippingZone | null>(null);

  const [shippingZones, setShippingZones] = useState<ShippingZone[]>([]);

  const handleManageLocations = (zone: ShippingZone, zones: ShippingZone[]) => {
    setManagingZone(zone);
    setShippingZones(zones);
  };

  const handleCloseLocationManager = () => {
    setManagingZone(null);
    setShippingZones([]);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'OVERVIEW':
        return <ShippingOverview />;

      case 'ZONES':
        return <ShippingZoneList onManageLocations={handleManageLocations} />;

      case 'POLICIES':
        return <ShippingPolicyManager />;

      case 'COURIERS':
        return <CourierProviderManager />;

      case 'RATES':
        return <ComingSoonSection title="Shipping Rates" />;

      case 'SHIPMENTS':
        return <ComingSoonSection title="Shipments" />;

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Shipping</h1>

        <p className="mt-1 text-sm text-gray-500">
          Configure customer delivery zones, shipping policies, courier rates and delivery
          operations.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <nav aria-label="Shipping sections" className="flex min-w-max">
            {SHIPPING_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  disabled={!tab.available}
                  onClick={() => {
                    if (tab.available) {
                      setActiveTab(tab.id);
                    }
                  }}
                  className={`relative flex min-w-[150px] items-center gap-3 px-4 py-4 text-left transition ${
                    isActive ? 'bg-[#E8F1EC]' : 'hover:bg-gray-50'
                  } ${!tab.available ? 'cursor-not-allowed opacity-45' : 'cursor-pointer'}`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      isActive ? 'bg-[#1F5C45] text-white' : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    <Icon size={17} />
                  </span>

                  <span className="min-w-0">
                    <span
                      className={`block text-sm font-medium ${
                        isActive ? 'text-[#164536]' : 'text-gray-700'
                      }`}
                    >
                      {tab.label}
                    </span>

                    <span className="mt-0.5 block max-w-[150px] truncate text-[11px] text-gray-500">
                      {tab.description}
                    </span>
                  </span>

                  {!tab.available && (
                    <span className="ml-auto rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-500">
                      Soon
                    </span>
                  )}

                  {isActive && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#1F5C45]" />}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div>{renderTabContent()}</div>

      {managingZone && (
        <ShippingLocationManager
          zone={managingZone}
          zones={shippingZones}
          onClose={handleCloseLocationManager}
        />
      )}
    </div>
  );
}

function ShippingOverview() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Shipping Overview</h2>

        <p className="mt-1 text-sm text-gray-500">
          Manage the main configuration that controls how Niirola calculates and fulfills customer
          deliveries.
        </p>
      </div>

      <ShippingAssignmentSettings />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <OverviewCard
          icon={MapPinned}
          title="Delivery Zones"
          description="Configure customer-facing delivery zones and location assignments."
          tab="ZONES"
        />

        <OverviewCard
          icon={Settings2}
          title="Shipping Policies"
          description="Configure free delivery thresholds and COD advance requirements."
          tab="POLICIES"
        />

        <OverviewCard
          icon={PackageCheck}
          title="Shipping Rates"
          description="Configure operational courier rates separately from customer delivery charges."
          tab="RATES"
          comingSoon
        />

        <OverviewCard
          icon={Truck}
          title="Courier Providers"
          description="Manage courier integrations, provider status and selection rules."
          tab="COURIERS"
        />

        <OverviewCard
          icon={PackageCheck}
          title="Shipments"
          description="Monitor courier assignments and shipment delivery operations."
          tab="SHIPMENTS"
          comingSoon
        />
      </div>

      <div className="rounded-xl border border-[#CFE2D7] bg-[#E8F1EC]/60 px-5 py-4">
        <p className="text-sm font-semibold text-[#164536]">Shipping architecture</p>

        <p className="mt-1 text-xs leading-5 text-gray-600">
          Customer delivery charges, free-delivery rules, COD advance rules and courier operational
          costs are kept as separate concerns. This prevents courier pricing changes from affecting
          customer-facing shipping policies.
        </p>
      </div>
    </div>
  );
}

interface OverviewCardProps {
  icon: typeof MapPinned;
  title: string;
  description: string;
  tab: ShippingTab;
  comingSoon?: boolean;
}

function OverviewCard({
  icon: Icon,
  title,
  description,
  tab,
  comingSoon = false,
}: OverviewCardProps) {
  return (
    <button
      type="button"
      disabled={comingSoon}
      onClick={() => {
        if (!comingSoon) {
          // This card is intentionally visual for now.
          // Tab navigation remains the source of navigation.
        }
      }}
      className={`rounded-xl border bg-white p-5 text-left transition ${
        comingSoon
          ? 'cursor-not-allowed border-gray-200 opacity-60'
          : 'border-gray-200 hover:border-[#1F5C45] hover:shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8F1EC] text-[#1F5C45]">
          <Icon size={19} />
        </div>

        {comingSoon && (
          <span className="rounded-full bg-gray-100 px-2 py-1 text-[10px] font-medium text-gray-500">
            Coming Soon
          </span>
        )}
      </div>

      <h3 className="mt-4 text-sm font-semibold text-gray-900">{title}</h3>

      <p className="mt-1 text-xs leading-5 text-gray-500">{description}</p>

      {!comingSoon && (
        <p className="mt-4 text-xs font-medium text-[#1F5C45]">Open {tab.toLowerCase()} →</p>
      )}
    </button>
  );
}

interface ComingSoonSectionProps {
  title: string;
}

function ComingSoonSection({ title }: ComingSoonSectionProps) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white">
      <div className="flex min-h-72 flex-col items-center justify-center px-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-500">
          <PackageCheck size={22} />
        </div>

        <h2 className="mt-4 text-base font-semibold text-gray-900">{title}</h2>

        <p className="mt-1 max-w-md text-sm leading-6 text-gray-500">
          This shipping section is reserved for the next implementation phase.
        </p>
      </div>
    </section>
  );
}
