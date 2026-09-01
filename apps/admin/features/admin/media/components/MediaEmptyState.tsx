'use client';

import { ImagePlus } from 'lucide-react';

interface MediaEmptyStateProps {
  hasFilter?: boolean;
  onUpload?: () => void;
}

export default function MediaEmptyState({ hasFilter = false, onUpload }: MediaEmptyStateProps) {
  return (
    <section className="rounded-2xl border border-dashed border-[#D7E0DA] bg-white px-6 py-14 text-center shadow-sm">
      <div
        aria-hidden="true"
        className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F1EC] text-[#1F5C45]"
      >
        <ImagePlus size={21} />
      </div>

      <h2 className="mt-4 text-base font-semibold text-[#263A31]">
        {hasFilter ? 'No media in this folder' : 'Your media library is empty'}
      </h2>

      <p className="mx-auto mt-1 max-w-md text-sm text-[#6F8075]">
        {hasFilter
          ? 'There are no media assets available in the selected folder.'
          : 'Upload your first business image to start building the Niirola media library.'}
      </p>

      {!hasFilter && onUpload && (
        <button
          type="button"
          onClick={onUpload}
          className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#1F5C45] px-4 text-sm font-semibold text-white transition hover:bg-[#164536] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/30 focus:ring-offset-2"
        >
          <ImagePlus size={17} />
          Upload media
        </button>
      )}
    </section>
  );
}
