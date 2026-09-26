'use client';

import BannerEditPageContent from './BannerEditPageContent';

interface BannerEditPageProps {
  bannerId: string;
}

export default function BannerEditPage({ bannerId }: BannerEditPageProps) {
  return (
    <div className="space-y-6">
      <BannerEditPageContent bannerId={bannerId} />
    </div>
  );
}
