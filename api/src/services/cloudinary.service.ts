import type { UploadApiErrorResponse, UploadApiResponse } from 'cloudinary';

import cloudinary from '../config/cloudinary.config';

export interface CloudinaryUploadResult {
  publicId: string;
  secureUrl: string;
  resourceType: 'image' | 'video';
  format: string;
  width?: number;
  height?: number;
  bytes: number;
}

/*
 * ============================================================
 * UPLOAD IMAGE
 * ============================================================
 */

export const uploadImageToCloudinary = (
  buffer: Buffer,
  folder: string,
): Promise<CloudinaryUploadResult> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [
          {
            quality: 'auto',
            fetch_format: 'auto',
          },
        ],
      },
      (error: UploadApiErrorResponse | undefined, result: UploadApiResponse | undefined) => {
        if (error) {
          reject(error);
          return;
        }

        if (!result) {
          reject(new Error('Cloudinary upload failed: no result returned'));
          return;
        }

        resolve({
          publicId: result.public_id,
          secureUrl: result.secure_url,
          resourceType: result.resource_type === 'video' ? 'video' : 'image',
          format: result.format,
          width: result.width,
          height: result.height,
          bytes: result.bytes,
        });
      },
    );

    uploadStream.end(buffer);
  });
};

/*
 * ============================================================
 * DELETE ASSET
 * ============================================================
 */

export const deleteFromCloudinary = (
  publicId: string,
  resourceType: 'image' | 'video' = 'image',
): Promise<void> => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.destroy(
      publicId,
      {
        resource_type: resourceType,
        invalidate: true,
      },
      (error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      },
    );
  });
};

/*
 * ============================================================
 * MOVE ASSET
 * ============================================================
 */

/**
 * Move a Cloudinary asset to another folder.
 *
 * The asset filename/public ID is preserved while the
 * folder path is changed.
 *
 * Example:
 *
 * niirola/products/abc123
 *        ↓
 * niirola/banners/abc123
 */
export const moveCloudinaryAsset = (
  publicId: string,
  targetFolder: string,
  resourceType: 'image' | 'video' = 'image',
): Promise<{
  publicId: string;
  secureUrl: string;
}> => {
  return new Promise((resolve, reject) => {
    if (!publicId.trim()) {
      reject(new Error('INVALID_CLOUDINARY_PUBLIC_ID'));
      return;
    }

    if (!targetFolder.trim()) {
      reject(new Error('INVALID_CLOUDINARY_FOLDER'));
      return;
    }

    const lastSlashIndex = publicId.lastIndexOf('/');

    const fileName = lastSlashIndex >= 0 ? publicId.substring(lastSlashIndex + 1) : publicId;

    if (!fileName) {
      reject(new Error('INVALID_CLOUDINARY_PUBLIC_ID'));
      return;
    }

    const normalizedTargetFolder = targetFolder.replace(/\/+$/, '');

    const targetPublicId = `${normalizedTargetFolder}/${fileName}`;

    if (targetPublicId === publicId) {
      reject(new Error('CLOUDINARY_ASSET_ALREADY_IN_TARGET_FOLDER'));
      return;
    }

    cloudinary.uploader.rename(
      publicId,
      targetPublicId,
      {
        resource_type: resourceType,
        invalidate: true,
        overwrite: false,
      },
      (error: UploadApiErrorResponse | undefined, result: UploadApiResponse | undefined) => {
        if (error) {
          reject(error);
          return;
        }

        if (!result) {
          reject(new Error('Cloudinary asset move failed: no result returned'));
          return;
        }

        resolve({
          publicId: result.public_id,
          secureUrl: result.secure_url,
        });
      },
    );
  });
};
