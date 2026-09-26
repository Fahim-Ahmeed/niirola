'use client';

import Link from 'next/link';
import { useGetAdminBundleByIdQuery } from '../api/bundle.api';
import BundleCreateForm from './bundle-create-form';
import useMedia from '@/features/admin/media/hooks/useMedia';
import useMediaFolders from '@/features/admin/media/hooks/useMediaFolders';

type BundleEditPageContentProps = {
  bundleId: string;
};

export default function BundleEditPageContent({ bundleId }: BundleEditPageContentProps) {
  const {
    data,
    isLoading: isBundleLoading,
    isError: isBundleError,
  } = useGetAdminBundleByIdQuery(bundleId);

  const { folders: mediaFolders, isLoading: isMediaFoldersLoading } = useMediaFolders();

  const bundleMediaFolder = mediaFolders.find(
    (folder) => folder.slug === 'bundles' && folder.isActive,
  );

  const { mediaItems, isLoading: isMediaLoading } = useMedia({
    initialFolder: bundleMediaFolder,
  });

  if (isBundleLoading) {
    return (
      <main className="space-y-6">
        <Link
          href={`/bundles/${bundleId}`}
          className="text-sm font-medium text-[#1F5C45] hover:underline"
        >
          ← Back to Bundle
        </Link>

        <div className="rounded-2xl border border-[#E4EAE6] bg-white p-6">
          <p className="text-sm text-[#64756D]">Loading bundle...</p>
        </div>
      </main>
    );
  }

  if (isBundleError || !data?.data) {
    return (
      <main className="space-y-6">
        <Link href="/bundles" className="text-sm font-medium text-[#1F5C45] hover:underline">
          ← Back to Bundles
        </Link>

        <div className="rounded-2xl border border-red-200 bg-white p-6">
          <p className="text-sm text-red-600">Failed to load bundle. Please try again.</p>
        </div>
      </main>
    );
  }

  const bundle = data.data;

  return (
    <main className="space-y-6">
      <div>
        <Link
          href={`/bundles/${bundle._id}`}
          className="text-sm font-medium text-[#1F5C45] hover:underline"
        >
          ← Back to Bundle
        </Link>

        <h1 className="mt-3 text-2xl font-semibold text-[#164536]">Edit Bundle</h1>

        <p className="mt-1 text-sm text-[#64756D]">Update {bundle.name}</p>
      </div>

      <BundleCreateForm
        bundleId={bundle._id}
        initialBundle={bundle}
        mediaItems={mediaItems}
        bundleMediaFolder={bundleMediaFolder}
        isMediaLoading={isMediaLoading || isMediaFoldersLoading}
        onCancel={() => window.history.back()}
      />
    </main>
  );
}
