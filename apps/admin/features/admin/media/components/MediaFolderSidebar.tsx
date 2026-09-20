'use client';

import { Folder, FolderOpen, MoreHorizontal, Plus, Trash2, Pencil } from 'lucide-react';

import type { MediaFolder } from '../types/media.types';

interface MediaFolderSidebarProps {
  folders: MediaFolder[];
  selectedFolder?: MediaFolder;
  isLoading?: boolean;
  isDeleting?: boolean;
  onSelectFolder: (folder?: MediaFolder) => void;
  onCreateFolder: () => void;
  onEditFolder: (folder: MediaFolder) => void;
  onDeleteFolder: (folder: MediaFolder) => void;
}

export default function MediaFolderSidebar({
  folders,
  selectedFolder,
  isLoading = false,
  isDeleting = false,
  onSelectFolder,
  onCreateFolder,
  onEditFolder,
  onDeleteFolder,
}: MediaFolderSidebarProps) {
  const activeFolders = folders.filter((folder) => folder.isActive);

  return (
    <aside className="w-full shrink-0 rounded-2xl border border-[#E1E7E2] bg-white shadow-sm lg:w-64">
      <div className="flex items-center justify-between border-b border-[#E7ECE8] px-4 py-4">
        <div>
          <h2 className="text-sm font-semibold text-[#263A31]">Folders</h2>

          <p className="mt-0.5 text-xs text-[#8A9990]">Organize your media</p>
        </div>

        <button
          type="button"
          onClick={onCreateFolder}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8F1EC] text-[#1F5C45] transition hover:bg-[#DCEBE3] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/20"
          aria-label="Create new folder"
          title="Create new folder"
        >
          <Plus size={16} />
        </button>
      </div>

      <div className="p-2">
        <button
          type="button"
          onClick={() => onSelectFolder(undefined)}
          className={[
            'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition',
            !selectedFolder
              ? 'bg-[#E8F1EC] font-semibold text-[#1F5C45]'
              : 'font-medium text-[#52645A] hover:bg-[#F5F8F6] hover:text-[#164536]',
          ].join(' ')}
        >
          {!selectedFolder ? <FolderOpen size={17} /> : <Folder size={17} />}

          <span className="truncate">All media</span>
        </button>

        <div className="my-2 border-t border-[#EEF1EF]" />

        {isLoading ? (
          <div className="space-y-2 px-2 py-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="h-9 animate-pulse rounded-lg bg-[#F1F4F2]" />
            ))}
          </div>
        ) : activeFolders.length === 0 ? (
          <div className="px-3 py-5 text-center">
            <p className="text-xs text-[#8A9990]">No folders available.</p>
          </div>
        ) : (
          <div className="space-y-1">
            {activeFolders.map((folder) => {
              const isSelected = selectedFolder?.id === folder.id;

              return (
                <div
                  key={folder.id}
                  className={[
                    'group flex items-center gap-1 rounded-xl transition',
                    isSelected ? 'bg-[#E8F1EC]' : 'hover:bg-[#F5F8F6]',
                  ].join(' ')}
                >
                  <button
                    type="button"
                    onClick={() => onSelectFolder(folder)}
                    className={[
                      'flex min-w-0 flex-1 items-center gap-3 px-3 py-2.5 text-left text-sm',
                      isSelected
                        ? 'font-semibold text-[#1F5C45]'
                        : 'font-medium text-[#52645A] group-hover:text-[#164536]',
                    ].join(' ')}
                  >
                    {isSelected ? (
                      <FolderOpen size={17} className="shrink-0" />
                    ) : (
                      <Folder size={17} className="shrink-0" />
                    )}

                    <span className="truncate">{folder.name}</span>
                  </button>

                  {!folder.isSystem && (
                    <div className="relative pr-1">
                      <details className="group/menu relative">
                        <summary
                          className="flex h-8 w-8 cursor-pointer list-none items-center justify-center rounded-lg text-[#8A9990] transition hover:bg-white hover:text-[#164536] [&::-webkit-details-marker]:hidden"
                          aria-label={`Actions for ${folder.name}`}
                        >
                          <MoreHorizontal size={16} />
                        </summary>

                        <div className="absolute right-0 top-9 z-30 w-36 overflow-hidden rounded-xl border border-[#E1E7E2] bg-white py-1 shadow-lg">
                          <button
                            type="button"
                            onClick={() => onEditFolder(folder)}
                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-[#52645A] transition hover:bg-[#F5F8F6] hover:text-[#164536]"
                          >
                            <Pencil size={14} />
                            Rename
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteFolder(folder)}
                            disabled={isDeleting}
                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      </details>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
