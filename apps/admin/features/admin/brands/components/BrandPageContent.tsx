'use client';

import { useCallback, useState } from 'react';

import BrandList from './BrandList';
import BrandPageHeader from './BrandPageHeader';

export default function BrandPageContent() {
  const [totalBrands, setTotalBrands] = useState(0);

  const handleTotalChange = useCallback((total: number) => {
    setTotalBrands(total);
  }, []);

  return (
    <div className="space-y-6">
      <BrandPageHeader total={totalBrands} />

      <BrandList onTotalChange={handleTotalChange} />
    </div>
  );
}
