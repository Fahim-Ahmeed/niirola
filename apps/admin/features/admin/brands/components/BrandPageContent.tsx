'use client';

import BrandList from './BrandList';
import BrandPageHeader from './BrandPageHeader';

export default function BrandPageContent() {
  return (
    <div className="space-y-6">
      <BrandPageHeader />

      <BrandList />
    </div>
  );
}
