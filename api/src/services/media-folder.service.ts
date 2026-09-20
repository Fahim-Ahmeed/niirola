import { Types } from 'mongoose';

import { MediaFolder } from '../models/media-folder.model';
import { Media } from '../models/media.model';
import type {
  CreateMediaFolderInput,
  UpdateMediaFolderInput,
} from '../validators/media-folder.validators';

const CLOUDINARY_ROOT_FOLDER = 'niirola';

const normalizeName = (name: string) => name.trim();

const generateSlug = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const buildCloudinaryPath = (slug: string) => `${CLOUDINARY_ROOT_FOLDER}/${slug}`;

const validateObjectId = (id: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error('INVALID_MEDIA_FOLDER_ID');
  }
};

const ensureUniqueFolderNameAndSlug = async ({
  name,
  slug,
  excludeId,
}: {
  name?: string;
  slug?: string;
  excludeId?: string;
}) => {
  const orConditions = [];

  if (name) {
    orConditions.push({
      name: {
        $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
        $options: 'i',
      },
    });
  }

  if (slug) {
    orConditions.push({
      slug: slug.toLowerCase(),
    });
  }

  if (!orConditions.length) return;

  const filter: Record<string, unknown> = {
    $or: orConditions,
  };

  if (excludeId) {
    filter._id = { $ne: new Types.ObjectId(excludeId) };
  }

  const existingFolder = await MediaFolder.findOne(filter).lean();

  if (!existingFolder) return;

  if (slug && existingFolder.slug === slug.toLowerCase()) {
    throw new Error('MEDIA_FOLDER_SLUG_ALREADY_EXISTS');
  }

  throw new Error('MEDIA_FOLDER_NAME_ALREADY_EXISTS');
};

export const createMediaFolder = async ({
  name,
  slug,
  description,
  createdBy,
}: CreateMediaFolderInput & { createdBy: string }) => {
  if (!Types.ObjectId.isValid(createdBy)) {
    throw new Error('INVALID_CREATED_BY_ID');
  }

  const normalizedName = normalizeName(name);
  const normalizedSlug = slug ? slug.toLowerCase().trim() : generateSlug(name);

  if (!normalizedSlug) {
    throw new Error('INVALID_MEDIA_FOLDER_SLUG');
  }

  await ensureUniqueFolderNameAndSlug({
    name: normalizedName,
    slug: normalizedSlug,
  });

  const cloudinaryPath = buildCloudinaryPath(normalizedSlug);

  const folder = await MediaFolder.create({
    name: normalizedName,
    slug: normalizedSlug,
    cloudinaryPath,
    description: description?.trim() || undefined,
    isSystem: false,
    isActive: true,
    createdBy: new Types.ObjectId(createdBy),
  });

  return folder;
};

export const getMediaFolders = async () => {
  return MediaFolder.find({ isActive: true }).populate('createdBy', 'name email').sort({
    isSystem: -1,
    name: 1,
  });
};

export const getMediaFolderById = async (folderId: string) => {
  validateObjectId(folderId);

  const folder = await MediaFolder.findOne({
    _id: folderId,
    isActive: true,
  }).populate('createdBy', 'name email');

  if (!folder) {
    throw new Error('MEDIA_FOLDER_NOT_FOUND');
  }

  return folder;
};

export const updateMediaFolder = async (folderId: string, data: UpdateMediaFolderInput) => {
  validateObjectId(folderId);

  const folder = await MediaFolder.findById(folderId);

  if (!folder || !folder.isActive) {
    throw new Error('MEDIA_FOLDER_NOT_FOUND');
  }

  if (folder.isSystem) {
    throw new Error('SYSTEM_MEDIA_FOLDER_CANNOT_BE_MODIFIED');
  }

  const nextName = data.name !== undefined ? normalizeName(data.name) : folder.name;

  const nextSlug = data.slug !== undefined ? data.slug.toLowerCase().trim() : folder.slug;

  if (!nextSlug) {
    throw new Error('INVALID_MEDIA_FOLDER_SLUG');
  }

  await ensureUniqueFolderNameAndSlug({
    name: nextName,
    slug: nextSlug,
    excludeId: folderId,
  });

  /*
   * IMPORTANT:
   *
   * We intentionally DO NOT change cloudinaryPath here.
   *
   * Existing Cloudinary assets already live inside the original
   * physical folder. Renaming a logical MediaFolder must not break
   * existing assets.
   */
  folder.name = nextName;
  folder.slug = nextSlug;

  if (data.description !== undefined) {
    folder.description = data.description.trim() || undefined;
  }

  await folder.save();

  return folder;
};

export const deleteMediaFolder = async (folderId: string) => {
  validateObjectId(folderId);

  const folder = await MediaFolder.findById(folderId);

  if (!folder || !folder.isActive) {
    throw new Error('MEDIA_FOLDER_NOT_FOUND');
  }

  if (folder.isSystem) {
    throw new Error('SYSTEM_MEDIA_FOLDER_CANNOT_BE_DELETED');
  }

  const mediaExists = await Media.exists({
    folder: folder._id,
  });

  if (mediaExists) {
    throw new Error('MEDIA_FOLDER_IN_USE');
  }

  /*
   * Soft-delete the logical folder.
   *
   * We intentionally do not delete a Cloudinary folder here.
   * Cloudinary folders are managed independently from our logical
   * MediaFolder entity.
   */
  folder.isActive = false;

  await folder.save();

  return {
    id: folder._id.toString(),
    name: folder.name,
    slug: folder.slug,
  };
};

/**
 * Resolve a system folder by its stable slug.
 *
 * Business modules such as Product, ProductVariant, Category,
 * Brand, Banner, Review, User and Bundle should use this helper
 * instead of hard-coding MongoDB ObjectIds.
 */
export const getSystemMediaFolderBySlug = async (slug: string) => {
  const folder = await MediaFolder.findOne({
    slug: slug.toLowerCase().trim(),
    isSystem: true,
    isActive: true,
  });

  if (!folder) {
    throw new Error('SYSTEM_MEDIA_FOLDER_NOT_FOUND');
  }

  return folder;
};

/**
 * Resolve a folder and ensure it is active.
 *
 * Used by generic Media Library operations such as upload/move.
 */
export const getActiveMediaFolderById = async (folderId: string) => {
  validateObjectId(folderId);

  const folder = await MediaFolder.findOne({
    _id: folderId,
    isActive: true,
  });

  if (!folder) {
    throw new Error('MEDIA_FOLDER_NOT_FOUND');
  }

  return folder;
};
