'use client';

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

interface StorefrontTabsProps {
  activeSection: StorefrontSection;
  onSectionChange: (section: StorefrontSection) => void;
}

const sections: {
  key: StorefrontSection;
  label: string;
}[] = [
  {
    key: 'general',
    label: 'General',
  },
  {
    key: 'order',
    label: 'Order Settings',
  },
  {
    key: 'navbar',
    label: 'Navbar',
  },
  {
    key: 'favicon',
    label: 'Favicon',
  },
  {
    key: 'whatsapp',
    label: 'WhatsApp',
  },
  {
    key: 'homepage',
    label: 'Homepage',
  },
  {
    key: 'footer',
    label: 'Footer',
  },
  {
    key: 'theme',
    label: 'Theme',
  },
  {
    key: 'appearance',
    label: 'Appearance Overrides',
  },
];

export default function StorefrontTabs({ activeSection, onSectionChange }: StorefrontTabsProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[#DCE9E3] bg-white p-1.5 shadow-sm">
      <div className="flex min-w-max gap-1">
        {sections.map((section) => {
          const isActive = activeSection === section.key;

          return (
            <button
              key={section.key}
              type="button"
              onClick={() => onSectionChange(section.key)}
              className={[
                'rounded-lg px-5 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-[#1F5C45] text-white shadow-sm'
                  : 'text-[#64748B] hover:bg-[#E8F1EC] hover:text-[#164536]',
              ].join(' ')}
            >
              {section.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
