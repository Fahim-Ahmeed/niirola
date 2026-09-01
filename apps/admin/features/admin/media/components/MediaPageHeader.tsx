'use client';

import { ImagePlus } from 'lucide-react';

interface MediaPageHeaderProps {
  totalMedia: number;
  onUpload: () => void;
}

export default function MediaPageHeader({ totalMedia, onUpload }: MediaPageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-[#164536]">Media</h1>

          <span className="rounded-full bg-[#E8F1EC] px-2.5 py-1 text-xs font-semibold text-[#1F5C45]">
            {totalMedia}
          </span>
        </div>

        <p className="mt-1 text-sm text-[#6F8075]">Manage your business images and media assets.</p>
      </div>

      <button
        type="button"
        onClick={onUpload}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#1F5C45] px-4 text-sm font-semibold text-white transition hover:bg-[#164536] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/30 focus:ring-offset-2"
      >
        <ImagePlus size={17} />
        Upload media
      </button>
    </header>
  );
}
