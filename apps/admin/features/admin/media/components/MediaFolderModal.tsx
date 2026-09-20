'use client';

import { useMemo, useState } from 'react';
import { FolderPlus, X } from 'lucide-react';

import type { MediaFolder } from '../types/media.types';

interface MediaFolderModalProps {
  open: boolean;
  folder?: MediaFolder | null;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; slug?: string; description?: string }) => void | Promise<void>;
}

const createSlug = (value: string): string => {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
};

export default function MediaFolderModal({
  open,
  folder,
  isSubmitting = false,
  onClose,
  onSubmit,
}: MediaFolderModalProps) {
  const isEditing = Boolean(folder);

  const [name, setName] = useState(() => folder?.name ?? '');
  const [slug, setSlug] = useState(() => folder?.slug ?? '');
  const [description, setDescription] = useState(() => folder?.description ?? '');

  const [slugManuallyEdited, setSlugManuallyEdited] = useState(() => Boolean(folder));

  const generatedSlug = useMemo(() => createSlug(name), [name]);

  if (!open) {
    return null;
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      return;
    }

    const finalSlug = slugManuallyEdited ? createSlug(slug) : generatedSlug;

    await onSubmit({
      name: trimmedName,
      slug: finalSlug || undefined,
      description: description.trim() || undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-folder-modal-title"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E5EAE6] px-6 py-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8F1EC] text-[#1F5C45]">
                <FolderPlus size={18} />
              </div>

              <h2 id="media-folder-modal-title" className="text-base font-semibold text-[#164536]">
                {isEditing ? 'Rename folder' : 'Create new folder'}
              </h2>
            </div>

            <p className="mt-2 text-sm text-[#718078]">
              {isEditing
                ? 'Update the folder name and description.'
                : 'Create a new folder for organizing your media assets.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close"
            className="rounded-lg p-2 text-[#718078] transition hover:bg-[#F4F7F5] hover:text-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5 px-6 py-5">
            <div>
              <label
                htmlFor="media-folder-name"
                className="mb-1.5 block text-sm font-medium text-[#263A31]"
              >
                Folder name
              </label>

              <input
                id="media-folder-name"
                type="text"
                value={name}
                onChange={(event) => {
                  const nextName = event.target.value;

                  setName(nextName);

                  if (!slugManuallyEdited) {
                    setSlug(createSlug(nextName));
                  }
                }}
                placeholder="e.g. Homepage Banners"
                maxLength={100}
                autoFocus
                disabled={isSubmitting}
                className="h-11 w-full rounded-xl border border-[#DDE4DF] px-3 text-sm text-[#263A31] outline-none transition placeholder:text-[#A0AAA4] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-[#F5F7F5]"
              />
            </div>

            <div>
              <label
                htmlFor="media-folder-slug"
                className="mb-1.5 block text-sm font-medium text-[#263A31]"
              >
                Slug
              </label>

              <input
                id="media-folder-slug"
                type="text"
                value={slug}
                onChange={(event) => {
                  setSlug(event.target.value);
                  setSlugManuallyEdited(true);
                }}
                placeholder="homepage-banners"
                maxLength={100}
                disabled={isSubmitting}
                className="h-11 w-full rounded-xl border border-[#DDE4DF] px-3 text-sm text-[#263A31] outline-none transition placeholder:text-[#A0AAA4] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-[#F5F7F5]"
              />

              <p className="mt-1.5 text-xs text-[#8A9990]">
                Use lowercase letters, numbers and hyphens.
              </p>
            </div>

            <div>
              <label
                htmlFor="media-folder-description"
                className="mb-1.5 block text-sm font-medium text-[#263A31]"
              >
                Description
                <span className="ml-1 font-normal text-[#9AA59F]">(optional)</span>
              </label>

              <textarea
                id="media-folder-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What type of media belongs here?"
                maxLength={300}
                rows={3}
                disabled={isSubmitting}
                className="w-full resize-none rounded-xl border border-[#DDE4DF] px-3 py-2.5 text-sm text-[#263A31] outline-none transition placeholder:text-[#A0AAA4] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-[#F5F7F5]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#E5EAE6] bg-[#FAFBFA] px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-10 rounded-xl border border-[#DDE4DF] px-4 text-sm font-medium text-[#52645A] transition hover:bg-white hover:text-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#1F5C45] px-4 text-sm font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : isEditing ? 'Save changes' : 'Create folder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
