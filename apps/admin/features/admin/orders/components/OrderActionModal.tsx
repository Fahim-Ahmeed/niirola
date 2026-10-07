'use client';

import { useId, useState } from 'react';

interface OrderActionModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  requireNote?: boolean;
  notePlaceholder?: string;
  isLoading?: boolean;
  onConfirm: (note?: string) => void;
  onClose: () => void;
}

export default function OrderActionModal({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  destructive = false,
  requireNote = false,
  notePlaceholder = 'Add an internal note...',
  isLoading = false,
  onConfirm,
  onClose,
}: OrderActionModalProps) {
  const [note, setNote] = useState('');

  const noteId = useId();
  const titleId = useId();

  if (!open) {
    return null;
  }

  const trimmedNote = note.trim();

  const canConfirm = !requireNote || trimmedNote.length > 0;

  const handleConfirm = () => {
    if (!canConfirm || isLoading) {
      return;
    }

    onConfirm(trimmedNote || undefined);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
        {/* Header */}
        <div className="border-b px-6 py-4">
          <h2 id={titleId} className="text-lg font-semibold text-gray-900">
            {title}
          </h2>
        </div>

        {/* Content */}
        <div className="space-y-4 px-6 py-5">
          <p className="text-sm leading-6 text-gray-600">{description}</p>

          <div>
            <label htmlFor={noteId} className="mb-2 block text-sm font-medium text-gray-700">
              Internal note
              {!requireNote && <span className="ml-1 font-normal text-gray-400">(optional)</span>}
            </label>

            <textarea
              id={noteId}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder={notePlaceholder}
              rows={4}
              maxLength={1000}
              disabled={isLoading}
              className="w-full resize-none rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-gray-500 focus:ring-2 focus:ring-gray-200 disabled:cursor-not-allowed disabled:bg-gray-100"
            />

            <div className="mt-1.5 flex items-center justify-between">
              {requireNote && !trimmedNote ? (
                <p className="text-xs text-red-600">A note is required.</p>
              ) : (
                <span />
              )}

              <span className="text-xs text-gray-400">{note.length}/1000</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 border-t bg-gray-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={!canConfirm || isLoading}
            className={`rounded-lg px-4 py-2 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
              destructive ? 'bg-red-600 hover:bg-red-700' : 'bg-[#1F5C45] hover:bg-[#164536]'
            }`}
          >
            {isLoading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
