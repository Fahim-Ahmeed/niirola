'use client';

import Link from 'next/link';

import BundleCreateForm from './bundle-create-form';

import useMedia from '@/features/admin/media/hooks/useMedia';
import useMediaFolders from '@/features/admin/media/hooks/useMediaFolders';

export default function BundleCreatePageContent() {
  const { folders: mediaFolders, isLoading: isMediaFoldersLoading } = useMediaFolders();

  const bundleMediaFolder = mediaFolders.find(
    (folder) => folder.slug === 'bundles' && folder.isActive,
  );

  const { mediaItems, isLoading: isMediaLoading } = useMedia({
    initialFolder: bundleMediaFolder,
  });

  return (
    <main className="space-y-6">
      <div>
        <Link href="/bundles" className="text-sm font-medium text-[#1F5C45] hover:underline">
          ← Back to Bundles
        </Link>

        <h1 className="mt-3 text-2xl font-bold text-[#164536]">Create Bundle</h1>

        <p className="mt-1 text-sm text-[#7A8981]">
          Create a draft bundle and configure its products, pricing, images, and schedule.
        </p>
      </div>

      <BundleCreateForm
        mediaItems={mediaItems}
        bundleMediaFolder={bundleMediaFolder}
        isMediaLoading={isMediaLoading || isMediaFoldersLoading}
      />
    </main>
  );
}
