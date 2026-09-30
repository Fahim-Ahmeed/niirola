'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { useUpdateStorefrontSettingsMutation } from '../api/storefrontSettingsApi';

import type {
  StorefrontFooterColumn,
  StorefrontFooterLink,
  StorefrontSettings,
} from '../types/storefront-settings.types';

interface FooterSettingsProps {
  settings: StorefrontSettings;
}

const createNewFooterLink = (sortOrder: number): StorefrontFooterLink => ({
  label: 'New Link',
  href: '/',
  isVisible: true,
  sortOrder,
  openInNewTab: false,
});

const createNewFooterColumn = (sortOrder: number): StorefrontFooterColumn => ({
  title: 'New Column',
  isVisible: true,
  sortOrder,
  links: [],
});

export default function FooterSettings({ settings }: FooterSettingsProps) {
  const [updateStorefrontSettings, { isLoading: isSaving }] = useUpdateStorefrontSettingsMutation();

  const [isEnabled, setIsEnabled] = useState(settings.footer.isEnabled);

  const [copyrightText, setCopyrightText] = useState(settings.footer.copyrightText ?? '');

  const [columns, setColumns] = useState<StorefrontFooterColumn[]>(
    [...settings.footer.columns]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((column) => ({
        ...column,
        links: [...column.links].sort((a, b) => a.sortOrder - b.sortOrder),
      })),
  );

  const [draggedColumnIndex, setDraggedColumnIndex] = useState<number | null>(null);

  const [draggedLink, setDraggedLink] = useState<{
    columnIndex: number;
    linkIndex: number;
  } | null>(null);

  const handleColumnChange = (
    columnIndex: number,
    field: keyof StorefrontFooterColumn,
    value: string | boolean,
  ) => {
    setColumns((currentColumns) =>
      currentColumns.map((column, index) =>
        index === columnIndex
          ? {
              ...column,
              [field]: value,
            }
          : column,
      ),
    );
  };

  const handleAddColumn = () => {
    setColumns((currentColumns) => [
      ...currentColumns,
      createNewFooterColumn(currentColumns.length),
    ]);
  };

  const handleRemoveColumn = (columnIndex: number) => {
    setColumns((currentColumns) => currentColumns.filter((_, index) => index !== columnIndex));
  };

  const handleAddLink = (columnIndex: number) => {
    setColumns((currentColumns) =>
      currentColumns.map((column, index) =>
        index === columnIndex
          ? {
              ...column,
              links: [...column.links, createNewFooterLink(column.links.length)],
            }
          : column,
      ),
    );
  };

  const handleRemoveLink = (columnIndex: number, linkIndex: number) => {
    setColumns((currentColumns) =>
      currentColumns.map((column, index) =>
        index === columnIndex
          ? {
              ...column,
              links: column.links.filter((_, itemIndex) => itemIndex !== linkIndex),
            }
          : column,
      ),
    );
  };

  const handleLinkChange = (
    columnIndex: number,
    linkIndex: number,
    field: keyof StorefrontFooterLink,
    value: string | boolean,
  ) => {
    setColumns((currentColumns) =>
      currentColumns.map((column, currentColumnIndex) =>
        currentColumnIndex === columnIndex
          ? {
              ...column,
              links: column.links.map((link, currentLinkIndex) =>
                currentLinkIndex === linkIndex
                  ? {
                      ...link,
                      [field]: value,
                    }
                  : link,
              ),
            }
          : column,
      ),
    );
  };

  const handleColumnDragStart = (index: number) => {
    setDraggedColumnIndex(index);
  };

  const handleColumnDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleColumnDrop = (event: React.DragEvent<HTMLDivElement>, dropIndex: number) => {
    event.preventDefault();

    if (draggedColumnIndex === null || draggedColumnIndex === dropIndex) {
      setDraggedColumnIndex(null);
      return;
    }

    setColumns((currentColumns) => {
      const reorderedColumns = [...currentColumns];

      const [draggedColumn] = reorderedColumns.splice(draggedColumnIndex, 1);

      reorderedColumns.splice(dropIndex, 0, draggedColumn);

      return reorderedColumns;
    });

    setDraggedColumnIndex(null);
  };

  const handleColumnDragEnd = () => {
    setDraggedColumnIndex(null);
  };

  const handleLinkDragStart = (columnIndex: number, linkIndex: number) => {
    setDraggedLink({
      columnIndex,
      linkIndex,
    });
  };

  const handleLinkDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleLinkDrop = (
    event: React.DragEvent<HTMLDivElement>,
    targetColumnIndex: number,
    targetLinkIndex: number,
  ) => {
    event.preventDefault();

    if (!draggedLink) {
      return;
    }

    if (
      draggedLink.columnIndex !== targetColumnIndex ||
      draggedLink.linkIndex === targetLinkIndex
    ) {
      setDraggedLink(null);
      return;
    }

    setColumns((currentColumns) =>
      currentColumns.map((column, columnIndex) => {
        if (columnIndex !== targetColumnIndex) {
          return column;
        }

        const reorderedLinks = [...column.links];

        const [draggedItem] = reorderedLinks.splice(draggedLink.linkIndex, 1);

        reorderedLinks.splice(targetLinkIndex, 0, draggedItem);

        return {
          ...column,
          links: reorderedLinks,
        };
      }),
    );

    setDraggedLink(null);
  };

  const handleLinkDragEnd = () => {
    setDraggedLink(null);
  };

  const handleSave = async () => {
    const normalizedColumns = columns.map((column, columnIndex) => ({
      ...column,
      sortOrder: columnIndex,
      links: column.links.map((link, linkIndex) => ({
        ...link,
        sortOrder: linkIndex,
      })),
    }));

    try {
      await updateStorefrontSettings({
        footer: {
          isEnabled,
          copyrightText,
          columns: normalizedColumns,
        },
      }).unwrap();

      toast.success('Footer settings updated successfully.');
    } catch (error) {
      /*
       * API errors are already handled by apiToastMiddleware.
       * Do not show another error toast here.
       */
      console.error('Failed to update footer settings:', error);
    }
  };

  return (
    <div className="rounded-xl border border-[#DCE9E3] bg-white shadow-sm">
      {/* Header */}
      <div className="border-b border-[#E8EFEB] px-6 py-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#164536]">Footer Settings</h2>

            <p className="mt-1 text-sm text-[#64748B]">
              Manage footer columns, links and copyright content.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsEnabled((previous) => !previous)}
            className={[
              'relative h-6 w-11 rounded-full transition-colors',
              isEnabled ? 'bg-[#1F5C45]' : 'bg-[#CBD5D1]',
            ].join(' ')}
            aria-label="Toggle footer"
          >
            <span
              className={[
                'absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform',
                isEnabled ? 'translate-x-6' : 'translate-x-1',
              ].join(' ')}
            />
          </button>
        </div>
      </div>

      <div className="space-y-6 p-6">
        {/* Copyright */}
        <div>
          <label className="mb-2 block text-sm font-medium text-[#334155]">Copyright Text</label>

          <input
            type="text"
            value={copyrightText}
            onChange={(event) => setCopyrightText(event.target.value)}
            className="w-full rounded-lg border border-[#D5E2DC] bg-white px-3 py-2.5 text-sm text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
            placeholder="© 2026 Niirola. All rights reserved."
          />
        </div>

        {/* Columns */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[#164536]">Footer Columns</h3>

              <p className="mt-1 text-xs text-[#64748B]">Drag columns to change their order.</p>
            </div>

            <span className="rounded-full bg-[#E8F1EC] px-3 py-1 text-xs font-medium text-[#1F5C45]">
              {columns.length} column
              {columns.length !== 1 ? 's' : ''}
            </span>
          </div>

          {columns.map((column, columnIndex) => (
            <div
              key={column._id ?? `column-${columnIndex}`}
              draggable
              onDragStart={() => handleColumnDragStart(columnIndex)}
              onDragOver={handleColumnDragOver}
              onDrop={(event) => handleColumnDrop(event, columnIndex)}
              onDragEnd={handleColumnDragEnd}
              className={[
                'rounded-xl border bg-[#F8FAF9] p-5 transition-all',
                draggedColumnIndex === columnIndex
                  ? 'border-[#1F5C45] opacity-50'
                  : 'border-[#DCE9E3]',
              ].join(' ')}
            >
              {/* Column Header */}
              <div className="mb-5 flex items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className="cursor-grab select-none rounded-lg border border-[#D5E2DC] bg-white px-2.5 py-2 text-[#64748B] active:cursor-grabbing"
                    title="Drag to reorder column"
                  >
                    ⋮⋮
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#164536]">
                      {column.title || `Footer Column ${columnIndex + 1}`}
                    </p>

                    <p className="mt-1 text-xs text-[#64748B]">Position {columnIndex + 1}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleRemoveColumn(columnIndex)}
                    className="rounded-lg border border-[#F0D5D2] bg-white px-3 py-2 text-xs font-medium text-[#B9827D] transition hover:bg-[#FDF7F6]"
                  >
                    Remove
                  </button>

                  <button
                    type="button"
                    onClick={() => handleColumnChange(columnIndex, 'isVisible', !column.isVisible)}
                    className={[
                      'relative h-6 w-11 rounded-full transition-colors',
                      column.isVisible ? 'bg-[#1F5C45]' : 'bg-[#CBD5D1]',
                    ].join(' ')}
                    aria-label={`Toggle ${column.title}`}
                  >
                    <span
                      className={[
                        'absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform',
                        column.isVisible ? 'translate-x-6' : 'translate-x-1',
                      ].join(' ')}
                    />
                  </button>
                </div>
              </div>

              {/* Column Title */}
              <div className="mb-5">
                <label className="mb-2 block text-sm font-medium text-[#334155]">
                  Column Title
                </label>

                <input
                  type="text"
                  value={column.title}
                  onChange={(event) => handleColumnChange(columnIndex, 'title', event.target.value)}
                  className="w-full rounded-lg border border-[#D5E2DC] bg-white px-3 py-2.5 text-sm text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
                  placeholder="Column title"
                />
              </div>

              {/* Links */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#164536]">Links</p>

                    <p className="mt-1 text-xs text-[#64748B]">Drag links to change their order.</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddLink(columnIndex)}
                    className="rounded-lg border border-[#AFCFC0] bg-white px-3 py-2 text-xs font-medium text-[#1F5C45] transition hover:bg-[#E8F1EC]"
                  >
                    + Add Link
                  </button>
                </div>

                {column.links.length === 0 && (
                  <div className="rounded-lg border border-dashed border-[#CFE3D9] bg-white px-4 py-6 text-center">
                    <p className="text-xs text-[#64748B]">No links added yet.</p>
                  </div>
                )}

                {column.links.map((link, linkIndex) => (
                  <div
                    key={link._id ?? `link-${columnIndex}-${linkIndex}`}
                    draggable
                    onDragStart={() => handleLinkDragStart(columnIndex, linkIndex)}
                    onDragOver={handleLinkDragOver}
                    onDrop={(event) => handleLinkDrop(event, columnIndex, linkIndex)}
                    onDragEnd={handleLinkDragEnd}
                    className={[
                      'rounded-lg border bg-white p-4 transition-all',
                      draggedLink?.columnIndex === columnIndex &&
                      draggedLink?.linkIndex === linkIndex
                        ? 'border-[#1F5C45] opacity-50'
                        : 'border-[#DCE9E3]',
                    ].join(' ')}
                  >
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="cursor-grab select-none rounded-md border border-[#D5E2DC] px-2 py-1.5 text-xs text-[#64748B] active:cursor-grabbing"
                          title="Drag to reorder link"
                        >
                          ⋮⋮
                        </div>

                        <span className="text-xs font-medium text-[#64748B]">
                          Link {linkIndex + 1}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleRemoveLink(columnIndex, linkIndex)}
                          className="text-xs font-medium text-[#B9827D] hover:underline"
                        >
                          Remove
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleLinkChange(columnIndex, linkIndex, 'isVisible', !link.isVisible)
                          }
                          className={[
                            'relative h-5 w-9 rounded-full transition-colors',
                            link.isVisible ? 'bg-[#1F5C45]' : 'bg-[#CBD5D1]',
                          ].join(' ')}
                          aria-label={`Toggle ${link.label}`}
                        >
                          <span
                            className={[
                              'absolute top-1 h-3 w-3 rounded-full bg-white shadow-sm transition-transform',
                              link.isVisible ? 'translate-x-5' : 'translate-x-1',
                            ].join(' ')}
                          />
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      {/* Link Label */}
                      <div>
                        <label className="mb-2 block text-xs font-medium text-[#334155]">
                          Label
                        </label>

                        <input
                          type="text"
                          value={link.label}
                          onChange={(event) =>
                            handleLinkChange(columnIndex, linkIndex, 'label', event.target.value)
                          }
                          className="w-full rounded-lg border border-[#D5E2DC] bg-white px-3 py-2.5 text-sm text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
                          placeholder="Link label"
                        />
                      </div>

                      {/* Link URL */}
                      <div>
                        <label className="mb-2 block text-xs font-medium text-[#334155]">URL</label>

                        <input
                          type="text"
                          value={link.href}
                          onChange={(event) =>
                            handleLinkChange(columnIndex, linkIndex, 'href', event.target.value)
                          }
                          className="w-full rounded-lg border border-[#D5E2DC] bg-white px-3 py-2.5 text-sm text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
                          placeholder="/shop"
                        />
                      </div>

                      {/* New Tab */}
                      <div className="flex items-center justify-between rounded-lg border border-[#D5E2DC] bg-[#F8FAF9] px-4 py-3 md:col-span-2">
                        <div>
                          <p className="text-xs font-medium text-[#334155]">Open in New Tab</p>

                          <p className="mt-1 text-xs text-[#64748B]">Open this link separately.</p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleLinkChange(
                              columnIndex,
                              linkIndex,
                              'openInNewTab',
                              !link.openInNewTab,
                            )
                          }
                          className={[
                            'relative h-6 w-11 rounded-full transition-colors',
                            link.openInNewTab ? 'bg-[#1F5C45]' : 'bg-[#CBD5D1]',
                          ].join(' ')}
                          aria-label="Toggle open in new tab"
                        >
                          <span
                            className={[
                              'absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform',
                              link.openInNewTab ? 'translate-x-6' : 'translate-x-1',
                            ].join(' ')}
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Add Column */}
          <button
            type="button"
            onClick={handleAddColumn}
            className="w-full rounded-lg border border-dashed border-[#AFCFC0] bg-[#F8FAF9] px-4 py-3 text-sm font-medium text-[#1F5C45] transition hover:border-[#1F5C45] hover:bg-[#E8F1EC]"
          >
            + Add Footer Column
          </button>
        </div>

        {/* Save */}
        <div className="flex justify-end border-t border-[#E8EFEB] pt-5">
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="rounded-lg bg-[#1F5C45] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
