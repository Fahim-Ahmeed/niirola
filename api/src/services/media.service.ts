import { Types } from 'mongoose';

import {
  deleteFromCloudinary,
  uploadImageToCloudinary,
  type CloudinaryUploadResult,
} from './cloudinary.service';
import { Category } from '../models/category.model';
import { Brand } from '../models/brand.model';
import { Review } from '../models/review.model';
import type { UpdateMediaInput } from '../validators/media.validators';
import { Banner } from '../models/banner.model';
import User from '../models/user.model';
import { Media, type MediaFolder } from '../models/media.model';
import { Product } from '../models/product.model';
import { ProductVariant } from '../models/product-variant.model';

interface UploadMediaParams {
  buffer: Buffer;
  folder: MediaFolder;
  altText?: string;
  uploadedBy: string;
}

interface UploadMediaResult {
  id: string;
  publicId: string;
  secureUrl: string;
  resourceType: 'image' | 'video';
  format: string;
  width?: number;
  height?: number;
  bytes: number;
  folder: MediaFolder;
  altText?: string;
  uploadedBy: string;
}

/*
 * ============================================================
 * UPLOAD MEDIA
 * ============================================================
 *
 * Flow:
 *
 * Request
 *   ↓
 * Validate uploadedBy
 *   ↓
 * Upload to Cloudinary
 *   ↓
 * Create Media document
 *   ↓
 * Return normalized media response
 *
 * If MongoDB creation fails after Cloudinary upload,
 * the uploaded Cloudinary asset is automatically cleaned up.
 */
export const uploadMedia = async ({
  buffer,
  folder,
  altText,
  uploadedBy,
}: UploadMediaParams): Promise<UploadMediaResult> => {
  if (!Types.ObjectId.isValid(uploadedBy)) {
    throw new Error('INVALID_UPLOADED_BY_ID');
  }

  let cloudinaryResult: CloudinaryUploadResult | null = null;

  try {
    cloudinaryResult = await uploadImageToCloudinary(buffer, folder);

    const media = await Media.create({
      publicId: cloudinaryResult.publicId,
      secureUrl: cloudinaryResult.secureUrl,
      resourceType: cloudinaryResult.resourceType,
      format: cloudinaryResult.format,
      width: cloudinaryResult.width,
      height: cloudinaryResult.height,
      bytes: cloudinaryResult.bytes,
      folder,
      altText,
      uploadedBy: new Types.ObjectId(uploadedBy),
    });

    return {
      id: media._id.toString(),
      publicId: media.publicId,
      secureUrl: media.secureUrl,
      resourceType: media.resourceType,
      format: media.format,
      width: media.width,
      height: media.height,
      bytes: media.bytes,
      folder: media.folder,
      altText: media.altText,
      uploadedBy: media.uploadedBy.toString(),
    };
  } catch (error) {
    /*
     * Cloudinary upload succeeded but MongoDB operation failed.
     *
     * Clean up the Cloudinary asset so we don't leave
     * an orphaned file in Cloudinary.
     */
    if (cloudinaryResult?.publicId) {
      try {
        await deleteFromCloudinary(cloudinaryResult.publicId, cloudinaryResult.resourceType);
      } catch (cleanupError) {
        console.error('Failed to clean up Cloudinary asset:', {
          publicId: cloudinaryResult.publicId,
          error: cleanupError,
        });
      }
    }

    throw error;
  }
};

/*
 * ============================================================
 * DELETE MEDIA
 * ============================================================
 *
 * Safe deletion flow:
 *
 * Media ID
 *   ↓
 * Validate ObjectId
 *   ↓
 * Find Media
 *   ↓
 * Check Product usage
 *   ↓
 * Check ProductVariant usage
 *   ↓
 * If used → reject
 *   ↓
 * Delete from Cloudinary
 *   ↓
 * Delete from MongoDB
 */
export const deleteMedia = async (mediaId: string) => {
  if (!Types.ObjectId.isValid(mediaId)) {
    throw new Error('INVALID_MEDIA_ID');
  }

  const media = await Media.findById(mediaId);

  if (!media) {
    throw new Error('MEDIA_NOT_FOUND');
  }

  const [
    productUsingMedia,
    variantUsingMedia,
    categoryUsingMedia,
    brandUsingMedia,
    bannerUsingMedia,
    reviewUsingMedia,
    userUsingMedia,
  ] = await Promise.all([
    // Product images
    Product.exists({
      'images.mediaId': media._id,
    }),

    // Product variant images
    ProductVariant.exists({
      'images.mediaId': media._id,
    }),

    // Category image
    Category.exists({
      'image.mediaId': media._id,
    }),

    // Brand logo
    Brand.exists({
      'logo.mediaId': media._id,
    }),

    // Banner desktop/mobile images
    Banner.exists({
      $or: [
        {
          'desktopImage.mediaId': media._id,
        },
        {
          'mobileImage.mediaId': media._id,
        },
      ],
    }),

    // Review images
    Review.exists({
      'images.mediaId': media._id,
    }),

    // User profile image
    User.exists({
      'profileImage.mediaId': media._id,
    }),
  ]);

  if (
    productUsingMedia ||
    variantUsingMedia ||
    categoryUsingMedia ||
    brandUsingMedia ||
    bannerUsingMedia ||
    reviewUsingMedia ||
    userUsingMedia
  ) {
    throw new Error('MEDIA_IN_USE');
  }

  try {
    await deleteFromCloudinary(media.publicId, media.resourceType);
  } catch (error) {
    console.error('Failed to delete media from Cloudinary:', {
      mediaId: media._id.toString(),
      publicId: media.publicId,
      resourceType: media.resourceType,
      error,
    });

    throw new Error('MEDIA_DELETE_FAILED');
  }

  await Media.deleteOne({
    _id: media._id,
  });

  return {
    id: media._id.toString(),
    publicId: media.publicId,
  };
};

/*
 * ============================================================
 * GET MEDIA
 * ============================================================
 *
 * Supports:
 *
 * GET /media
 * GET /media?page=2
 * GET /media?limit=10
 * GET /media?folder=niirola/products
 */
export const getMedia = async ({
  page = 1,
  limit = 20,
  folder,
}: {
  page?: number;
  limit?: number;
  folder?: MediaFolder;
}) => {
  const skip = (page - 1) * limit;

  const filter: {
    folder?: MediaFolder;
  } = {};

  if (folder) {
    filter.folder = folder;
  }

  const [items, total] = await Promise.all([
    Media.find(filter)
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Media.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/*
 * ============================================================
 * GET MEDIA BY ID
 * ============================================================
 */
export const getMediaById = async (mediaId: string) => {
  if (!Types.ObjectId.isValid(mediaId)) {
    throw new Error('INVALID_MEDIA_ID');
  }

  const media = await Media.findById(mediaId).populate('uploadedBy', 'name email');

  if (!media) {
    throw new Error('MEDIA_NOT_FOUND');
  }

  return media;
};

/*
 * ============================================================
 * UPDATE MEDIA
 * ============================================================
 *
 * Currently updates metadata only.
 *
 * Cloudinary asset itself is not replaced here.
 */
export const updateMedia = async (mediaId: string, data: UpdateMediaInput) => {
  if (!Types.ObjectId.isValid(mediaId)) {
    throw new Error('INVALID_MEDIA_ID');
  }

  const media = await Media.findById(mediaId);

  if (!media) {
    throw new Error('MEDIA_NOT_FOUND');
  }

  if (data.altText !== undefined) {
    media.altText = data.altText;
  }

  await media.save();

  return media;
};
