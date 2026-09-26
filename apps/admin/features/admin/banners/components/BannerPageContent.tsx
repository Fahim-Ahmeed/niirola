'use client';

import BannerList from './BannerList';
import BannerPageHeader from './BannerPageHeader';

export default function BannerPageContent() {
  return (
    <div className="space-y-6">
      <BannerPageHeader />

      <BannerList />
    </div>
  );
}
