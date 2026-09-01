'use client';

import { useRef, useState } from 'react';
import { ImagePlus, Loader2, Upload, X } from 'lucide-react';

import type { MediaFolder } from '../types/media.types';

interface MediaUploadFormProps {
  isUploading?: boolean;
  onUpload: (formData: FormData) => Promise<void>;
  onCancel?: () => void;
}

const folderOptions: {
  value: MediaFolder;
  label: string;
}[] = [
  {
    value: 'niirola/products',
    label: 'Products',
  },
  {
    value: 'niirola/product-variants',
    label: 'Product variants',
  },
  {
    value: 'niirola/categories',
    label: 'Categories',
  },
  {
    value: 'niirola/brands',
    label: 'Brands',
  },
  {
    value: 'niirola/banners',
    label: 'Banners',
  },
  {
    value: 'niirola/reviews',
    label: 'Reviews',
  },
  {
    value: 'niirola/users',
    label: 'Users',
  },
  {
    value: 'niirola/content',
    label: 'Content',
  },
];

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export default function MediaUploadForm({
  isUploading = false,
  onUpload,
  onCancel,
}: MediaUploadFormProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [folder, setFolder] = useState<MediaFolder>('niirola/products');
  const [altText, setAltText] = useState('');
  const [error, setError] = useState('');

  const handleFileChange = (selectedFile: File | null) => {
    if (!selectedFile) {
      return;
    }

    setError('');

    if (!allowedTypes.includes(selectedFile.type)) {
      setError('Please select a JPG, PNG, WebP, or GIF image.');
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError('Image size must not exceed 10 MB.');
      return;
    }

    setFile(selectedFile);

    if (!altText.trim()) {
      const fileName = selectedFile.name.replace(/\.[^/.]+$/, '');

      setAltText(fileName.replace(/[-_]+/g, ' '));
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError('');

    if (!file) {
      setError('Please select an image.');
      return;
    }

    if (!folder) {
      setError('Please select a folder.');
      return;
    }

    const formData = new FormData();

    formData.append('file', file);
    formData.append('folder', folder);

    if (altText.trim()) {
      formData.append('altText', altText.trim());
    }

    try {
      await onUpload(formData);

      setFile(null);
      setAltText('');

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch {
      setError('Failed to upload the image. Please try again.');
    }
  };

  const removeSelectedFile = () => {
    setFile(null);
    setError('');

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* File */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#263A31]">Image</label>

        {!file ? (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-[#C9D5CD] bg-[#F8FAF8] px-5 py-10 text-center transition hover:border-[#1F5C45] hover:bg-[#F4F8F5] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E8F1EC] text-[#1F5C45]">
              <ImagePlus size={20} />
            </span>

            <span className="mt-3 text-sm font-semibold text-[#263A31]">Choose an image</span>

            <span className="mt-1 text-xs text-[#8A9990]">
              JPG, PNG, WebP or GIF · Maximum 10 MB
            </span>
          </button>
        ) : (
          <div className="flex items-center gap-3 rounded-xl border border-[#E1E7E2] bg-[#F8FAF8] p-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#E8F1EC] text-[#1F5C45]">
              <ImagePlus size={19} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-[#263A31]">{file.name}</p>

              <p className="mt-0.5 text-xs text-[#8A9990]">
                {(file.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>

            <button
              type="button"
              onClick={removeSelectedFile}
              disabled={isUploading}
              aria-label="Remove selected image"
              className="rounded-lg p-2 text-[#6F8075] transition hover:bg-white hover:text-[#B9827D] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={(event) => {
            handleFileChange(event.target.files?.[0] ?? null);
          }}
          disabled={isUploading}
          className="hidden"
        />
      </div>

      {/* Folder */}
      <div>
        <label htmlFor="media-folder" className="mb-1.5 block text-sm font-medium text-[#263A31]">
          Folder
        </label>

        <select
          id="media-folder"
          value={folder}
          onChange={(event) => {
            setFolder(event.target.value as MediaFolder);
          }}
          disabled={isUploading}
          className="h-11 w-full rounded-xl border border-[#E1E7E2] bg-white px-3.5 text-sm text-[#263A31] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F7F9F7]"
        >
          {folderOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Alt text */}
      <div>
        <label htmlFor="media-alt-text" className="mb-1.5 block text-sm font-medium text-[#263A31]">
          Alt text
        </label>

        <input
          id="media-alt-text"
          type="text"
          value={altText}
          onChange={(event) => setAltText(event.target.value)}
          maxLength={200}
          disabled={isUploading}
          placeholder="Describe the image"
          className="h-11 w-full rounded-xl border border-[#E1E7E2] bg-white px-3.5 text-sm text-[#263A31] outline-none transition placeholder:text-[#A0ABA5] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F7F9F7]"
        />

        <p className="mt-1.5 text-right text-xs text-[#8A9990]">{altText.length}/200</p>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#E8C9C6] bg-[#FDF5F4] px-3.5 py-3 text-sm text-[#9E5F59]"
        >
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-[#E8ECE9] pt-5 sm:flex-row sm:justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isUploading}
            className="h-10 rounded-xl border border-[#DDE4DF] px-4 text-sm font-medium text-[#52645A] transition hover:bg-[#F7F9F7] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
        )}

        <button
          type="submit"
          disabled={isUploading || !file}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#1F5C45] px-5 text-sm font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isUploading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload size={16} />
              Upload image
            </>
          )}
        </button>
      </div>
    </form>
  );
}
