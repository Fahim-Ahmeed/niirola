import { Types, type PipelineStage } from 'mongoose';

import {
  deleteFromCloudinary,
  moveCloudinaryAsset,
  uploadImageToCloudinary,
  type CloudinaryUploadResult,
} from './cloudinary.service';

import { Banner } from '../models/banner.model';
import { Brand } from '../models/brand.model';
import { Bundle } from '../models/bundle.model';
import { Category } from '../models/category.model';
import { Media } from '../models/media.model';
import { MediaFolder } from '../models/media-folder.model';
import { Product } from '../models/product.model';
import { ProductVariant } from '../models/product-variant.model';
import { Review } from '../models/review.model';
import User from '../models/user.model';

import { getActiveMediaFolderById } from './media-folder.service';

import type { GetMediaQueryInput, UpdateMediaInput } from '../validators/media.validators';

/*
 * ============================================================
 * TYPES
 * ============================================================
 */

interface UploadMediaParams {
  buffer: Buffer;
  folderId: string;
  altText?: string;
  uploadedBy: string;
}

interface MediaUsageItem {
  id: string;
  name: string;
}

interface MediaUsageResult {
  mediaId: string;
  isUsed: boolean;
  usage: {
    products: MediaUsageItem[];
    productVariants: MediaUsageItem[];
    bundles: MediaUsageItem[];
    categories: MediaUsageItem[];
    brands: MediaUsageItem[];
    banners: MediaUsageItem[];
    reviews: MediaUsageItem[];
    users: MediaUsageItem[];
  };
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
  folder: {
    id: string;
    name: string;
    slug: string;
    cloudinaryPath: string;
    isSystem: boolean;
  };
  altText?: string;
  uploadedBy: string;
}

type MediaSortOption = GetMediaQueryInput['sort'];

/*
 * ============================================================
 * INTERNAL HELPERS
 * ============================================================
 */

/**
 * Check whether a media asset is referenced by any
 * business entity in the system.
 */
const isMediaInUse = async (mediaId: Types.ObjectId): Promise<boolean> => {
  const [
    productUsingMedia,
    variantUsingMedia,
    bundleUsingMedia,
    categoryUsingMedia,
    brandUsingMedia,
    bannerUsingMedia,
    reviewUsingMedia,
    userUsingMedia,
  ] = await Promise.all([
    Product.exists({
      'images.mediaId': mediaId,
    }),

    ProductVariant.exists({
      'images.mediaId': mediaId,
    }),

    Bundle.exists({
      'images.mediaId': mediaId,
    }),

    Category.exists({
      'image.mediaId': mediaId,
    }),

    Brand.exists({
      'logo.mediaId': mediaId,
    }),

    Banner.exists({
      $or: [
        {
          'desktopImage.mediaId': mediaId,
        },
        {
          'mobileImage.mediaId': mediaId,
        },
      ],
    }),

    Review.exists({
      'images.mediaId': mediaId,
    }),

    User.exists({
      'profileImage.mediaId': mediaId,
    }),
  ]);

  return Boolean(
    productUsingMedia ||
    variantUsingMedia ||
    bundleUsingMedia ||
    categoryUsingMedia ||
    brandUsingMedia ||
    bannerUsingMedia ||
    reviewUsingMedia ||
    userUsingMedia,
  );
};

/**
 * Populate the standard Media relations returned
 * by media endpoints.
 */
const populateMedia = async (media: InstanceType<typeof Media>) => {
  await media.populate([
    {
      path: 'folder',
      select: 'name slug cloudinaryPath isSystem isActive',
    },
    {
      path: 'uploadedBy',
      select: 'name email',
    },
  ]);

  return media;
};

/**
 * Escape user-provided text before using it
 * inside a MongoDB regular expression.
 */
const escapeRegex = (value: string): string => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

/*
 * ============================================================
 * MEDIA USAGE LOOKUPS
 * ============================================================
 */

/**
 * Build MongoDB lookups used to determine whether a Media
 * document is referenced by any business entity.
 *
 * These lookups are only added when the caller requests
 * `usage=used` or `usage=unused`.
 *
 * Each lookup stops after the first matching document because
 * this pipeline only needs to know whether the media is used.
 */
const buildMediaUsageLookups = (): PipelineStage[] => [
  {
    $lookup: {
      from: Product.collection.name,
      let: {
        mediaId: '$_id',
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $in: [
                '$$mediaId',
                {
                  $ifNull: ['$images.mediaId', []],
                },
              ],
            },
          },
        },
        {
          $limit: 1,
        },
        {
          $project: {
            _id: 1,
          },
        },
      ],
      as: '_productUsage',
    },
  },

  {
    $lookup: {
      from: ProductVariant.collection.name,
      let: {
        mediaId: '$_id',
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $in: [
                '$$mediaId',
                {
                  $ifNull: ['$images.mediaId', []],
                },
              ],
            },
          },
        },
        {
          $limit: 1,
        },
        {
          $project: {
            _id: 1,
          },
        },
      ],
      as: '_variantUsage',
    },
  },

  {
    $lookup: {
      from: Bundle.collection.name,
      let: {
        mediaId: '$_id',
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $in: [
                '$$mediaId',
                {
                  $ifNull: ['$images.mediaId', []],
                },
              ],
            },
          },
        },
        {
          $limit: 1,
        },
        {
          $project: {
            _id: 1,
          },
        },
      ],
      as: '_bundleUsage',
    },
  },

  {
    $lookup: {
      from: Category.collection.name,
      let: {
        mediaId: '$_id',
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $eq: ['$$mediaId', '$image.mediaId'],
            },
          },
        },
        {
          $limit: 1,
        },
        {
          $project: {
            _id: 1,
          },
        },
      ],
      as: '_categoryUsage',
    },
  },

  {
    $lookup: {
      from: Brand.collection.name,
      let: {
        mediaId: '$_id',
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $eq: ['$$mediaId', '$logo.mediaId'],
            },
          },
        },
        {
          $limit: 1,
        },
        {
          $project: {
            _id: 1,
          },
        },
      ],
      as: '_brandUsage',
    },
  },

  {
    $lookup: {
      from: Banner.collection.name,
      let: {
        mediaId: '$_id',
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $or: [
                {
                  $eq: ['$$mediaId', '$desktopImage.mediaId'],
                },
                {
                  $eq: ['$$mediaId', '$mobileImage.mediaId'],
                },
              ],
            },
          },
        },
        {
          $limit: 1,
        },
        {
          $project: {
            _id: 1,
          },
        },
      ],
      as: '_bannerUsage',
    },
  },

  {
    $lookup: {
      from: Review.collection.name,
      let: {
        mediaId: '$_id',
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $in: [
                '$$mediaId',
                {
                  $ifNull: ['$images.mediaId', []],
                },
              ],
            },
          },
        },
        {
          $limit: 1,
        },
        {
          $project: {
            _id: 1,
          },
        },
      ],
      as: '_reviewUsage',
    },
  },

  {
    $lookup: {
      from: User.collection.name,
      let: {
        mediaId: '$_id',
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $eq: ['$$mediaId', '$profileImage.mediaId'],
            },
          },
        },
        {
          $limit: 1,
        },
        {
          $project: {
            _id: 1,
          },
        },
      ],
      as: '_userUsage',
    },
  },
];

/**
 * MongoDB expression that evaluates whether a Media
 * document is referenced by any business entity.
 */
const mediaUsageExpression = {
  $or: [
    {
      $gt: [
        {
          $size: '$_productUsage',
        },
        0,
      ],
    },

    {
      $gt: [
        {
          $size: '$_variantUsage',
        },
        0,
      ],
    },

    {
      $gt: [
        {
          $size: '$_bundleUsage',
        },
        0,
      ],
    },

    {
      $gt: [
        {
          $size: '$_categoryUsage',
        },
        0,
      ],
    },

    {
      $gt: [
        {
          $size: '$_brandUsage',
        },
        0,
      ],
    },

    {
      $gt: [
        {
          $size: '$_bannerUsage',
        },
        0,
      ],
    },

    {
      $gt: [
        {
          $size: '$_reviewUsage',
        },
        0,
      ],
    },

    {
      $gt: [
        {
          $size: '$_userUsage',
        },
        0,
      ],
    },
  ],
};

/*
 * ============================================================
 * MEDIA USAGE SUMMARY LOOKUPS
 * ============================================================
 */

/**
 * Build lightweight usage-count lookups for the current
 * Media Library page.
 *
 * These lookups run AFTER pagination, so the database only
 * calculates usage counts for the media items visible on
 * the current page.
 *
 * Each lookup returns the number of business entities that
 * reference the media.
 *
 * IMPORTANT:
 * This pipeline is used inside `$facet.items`, therefore
 * it must use Mongoose's FacetPipelineStage type.
 */
const buildMediaUsageSummaryLookups = (): PipelineStage.FacetPipelineStage[] => [
  {
    $lookup: {
      from: Product.collection.name,
      let: {
        mediaId: '$_id',
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $in: [
                '$$mediaId',
                {
                  $ifNull: ['$images.mediaId', []],
                },
              ],
            },
          },
        },
        {
          $count: 'count',
        },
      ],
      as: '_productUsageCount',
    },
  },

  {
    $lookup: {
      from: ProductVariant.collection.name,
      let: {
        mediaId: '$_id',
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $in: [
                '$$mediaId',
                {
                  $ifNull: ['$images.mediaId', []],
                },
              ],
            },
          },
        },
        {
          $count: 'count',
        },
      ],
      as: '_variantUsageCount',
    },
  },

  {
    $lookup: {
      from: Bundle.collection.name,
      let: {
        mediaId: '$_id',
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $in: [
                '$$mediaId',
                {
                  $ifNull: ['$images.mediaId', []],
                },
              ],
            },
          },
        },
        {
          $count: 'count',
        },
      ],
      as: '_bundleUsageCount',
    },
  },

  {
    $lookup: {
      from: Category.collection.name,
      let: {
        mediaId: '$_id',
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $eq: ['$$mediaId', '$image.mediaId'],
            },
          },
        },
        {
          $count: 'count',
        },
      ],
      as: '_categoryUsageCount',
    },
  },

  {
    $lookup: {
      from: Brand.collection.name,
      let: {
        mediaId: '$_id',
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $eq: ['$$mediaId', '$logo.mediaId'],
            },
          },
        },
        {
          $count: 'count',
        },
      ],
      as: '_brandUsageCount',
    },
  },

  {
    $lookup: {
      from: Banner.collection.name,
      let: {
        mediaId: '$_id',
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $or: [
                {
                  $eq: ['$$mediaId', '$desktopImage.mediaId'],
                },
                {
                  $eq: ['$$mediaId', '$mobileImage.mediaId'],
                },
              ],
            },
          },
        },
        {
          $count: 'count',
        },
      ],
      as: '_bannerUsageCount',
    },
  },

  {
    $lookup: {
      from: Review.collection.name,
      let: {
        mediaId: '$_id',
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $in: [
                '$$mediaId',
                {
                  $ifNull: ['$images.mediaId', []],
                },
              ],
            },
          },
        },
        {
          $count: 'count',
        },
      ],
      as: '_reviewUsageCount',
    },
  },

  {
    $lookup: {
      from: User.collection.name,
      let: {
        mediaId: '$_id',
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $eq: ['$$mediaId', '$profileImage.mediaId'],
            },
          },
        },
        {
          $count: 'count',
        },
      ],
      as: '_userUsageCount',
    },
  },
];

/**
 * MongoDB expression that calculates the total number
 * of business entities currently referencing a Media document.
 */
const mediaUsageCountExpression = {
  $add: [
    {
      $ifNull: [
        {
          $arrayElemAt: ['$_productUsageCount.count', 0],
        },
        0,
      ],
    },

    {
      $ifNull: [
        {
          $arrayElemAt: ['$_variantUsageCount.count', 0],
        },
        0,
      ],
    },

    {
      $ifNull: [
        {
          $arrayElemAt: ['$_bundleUsageCount.count', 0],
        },
        0,
      ],
    },

    {
      $ifNull: [
        {
          $arrayElemAt: ['$_categoryUsageCount.count', 0],
        },
        0,
      ],
    },

    {
      $ifNull: [
        {
          $arrayElemAt: ['$_brandUsageCount.count', 0],
        },
        0,
      ],
    },

    {
      $ifNull: [
        {
          $arrayElemAt: ['$_bannerUsageCount.count', 0],
        },
        0,
      ],
    },

    {
      $ifNull: [
        {
          $arrayElemAt: ['$_reviewUsageCount.count', 0],
        },
        0,
      ],
    },

    {
      $ifNull: [
        {
          $arrayElemAt: ['$_userUsageCount.count', 0],
        },
        0,
      ],
    },
  ],
};

/*
 * ============================================================
 * UPLOAD MEDIA
 * ============================================================
 */

/**
 * Upload a new media asset to Cloudinary and create
 * the corresponding Media document in MongoDB.
 *
 * If MongoDB creation fails after a successful Cloudinary
 * upload, the Cloudinary asset is removed to prevent orphans.
 */
export const uploadMedia = async ({
  buffer,
  folderId,
  altText,
  uploadedBy,
}: UploadMediaParams): Promise<UploadMediaResult> => {
  if (!Types.ObjectId.isValid(uploadedBy)) {
    throw new Error('INVALID_UPLOADED_BY_ID');
  }

  const folder = await getActiveMediaFolderById(folderId);

  let cloudinaryResult: CloudinaryUploadResult | null = null;

  try {
    cloudinaryResult = await uploadImageToCloudinary(buffer, folder.cloudinaryPath);

    const media = await Media.create({
      publicId: cloudinaryResult.publicId,
      secureUrl: cloudinaryResult.secureUrl,
      resourceType: cloudinaryResult.resourceType,
      format: cloudinaryResult.format,
      width: cloudinaryResult.width,
      height: cloudinaryResult.height,
      bytes: cloudinaryResult.bytes,
      folder: folder._id,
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

      folder: {
        id: folder._id.toString(),
        name: folder.name,
        slug: folder.slug,
        cloudinaryPath: folder.cloudinaryPath,
        isSystem: folder.isSystem,
      },

      altText: media.altText,
      uploadedBy: media.uploadedBy.toString(),
    };
  } catch (error) {
    /**
     * Cloudinary upload may succeed while MongoDB creation fails.
     * Clean up the Cloudinary asset to prevent an orphan.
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
 */

/**
 * Delete a media asset.
 *
 * Referenced media cannot be deleted.
 */
export const deleteMedia = async (mediaId: string) => {
  if (!Types.ObjectId.isValid(mediaId)) {
    throw new Error('INVALID_MEDIA_ID');
  }

  const media = await Media.findById(mediaId);

  if (!media) {
    throw new Error('MEDIA_NOT_FOUND');
  }

  if (await isMediaInUse(media._id)) {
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
 */

/**
 * Get paginated media assets with:
 *
 * - folder filtering
 * - server-side search
 * - used / unused filtering
 * - server-side sorting
 * - pagination
 * - lightweight usage summary
 *
 * Search fields:
 * - publicId
 * - altText
 *
 * Usage summary is calculated only for the current page.
 */
export const getMedia = async ({
  page = 1,
  limit = 20,
  folderId,
  search,
  usage = 'all',
  sort = 'newest',
}: GetMediaQueryInput) => {
  const normalizedPage = Math.max(1, Math.floor(page));

  const normalizedLimit = Math.min(100, Math.max(1, Math.floor(limit)));

  const skip = (normalizedPage - 1) * normalizedLimit;

  /*
   * ----------------------------------------------------------
   * BASE FILTER
   * ----------------------------------------------------------
   */

  const filter: Record<string, unknown> = {};

  if (folderId) {
    if (!Types.ObjectId.isValid(folderId)) {
      throw new Error('INVALID_MEDIA_FOLDER_ID');
    }

    filter.folder = new Types.ObjectId(folderId);
  }

  /*
   * ----------------------------------------------------------
   * SEARCH
   * ----------------------------------------------------------
   */

  if (search?.trim()) {
    const escapedSearch = escapeRegex(search.trim());

    filter.$or = [
      {
        publicId: {
          $regex: escapedSearch,
          $options: 'i',
        },
      },
      {
        altText: {
          $regex: escapedSearch,
          $options: 'i',
        },
      },
    ];
  }

  /*
   * ----------------------------------------------------------
   * SORT
   * ----------------------------------------------------------
   *
   * Media does not currently have a dedicated `name` field.
   * Therefore publicId is used as the stable sortable name.
   */

  const sortMap: Record<NonNullable<MediaSortOption>, Record<string, 1 | -1>> = {
    newest: {
      createdAt: -1,
      _id: -1,
    },

    oldest: {
      createdAt: 1,
      _id: 1,
    },

    'name-asc': {
      publicId: 1,
      _id: 1,
    },

    'name-desc': {
      publicId: -1,
      _id: -1,
    },

    'size-small': {
      bytes: 1,
      _id: 1,
    },

    'size-large': {
      bytes: -1,
      _id: -1,
    },
  };

  /*
   * ----------------------------------------------------------
   * BASE PIPELINE
   * ----------------------------------------------------------
   */

  const pipeline: PipelineStage[] = [
    {
      $match: filter,
    },
  ];

  /*
   * ----------------------------------------------------------
   * USAGE FILTER
   * ----------------------------------------------------------
   *
   * Do not execute usage lookups when `usage=all`.
   *
   * This keeps the default Media Library query cheaper.
   */

  if (usage !== 'all') {
    pipeline.push(...buildMediaUsageLookups());

    pipeline.push({
      $addFields: {
        _isUsed: mediaUsageExpression,
      },
    });

    pipeline.push({
      $match:
        usage === 'used'
          ? {
              _isUsed: true,
            }
          : {
              _isUsed: false,
            },
    });
  }

  /*
   * ----------------------------------------------------------
   * CURRENT PAGE PIPELINE
   * ----------------------------------------------------------
   *
   * Sorting, skipping and limiting happen BEFORE usage
   * summary lookups.
   *
   * Therefore if the page size is 20, usage summary is
   * calculated only for those 20 media items.
   *
   * IMPORTANT:
   * `$facet.items` requires FacetPipelineStage[] in the
   * installed Mongoose typings.
   */

  const itemPipeline: PipelineStage.FacetPipelineStage[] = [
    {
      $sort: sortMap[sort ?? 'newest'],
    },

    {
      $skip: skip,
    },

    {
      $limit: normalizedLimit,
    },
  ];

  /*
   * ----------------------------------------------------------
   * USAGE SUMMARY
   * ----------------------------------------------------------
   *
   * Always include lightweight usage information in the
   * paginated media response.
   *
   * This avoids requiring the frontend to send an
   * `includeUsageSummary` flag.
   */

  itemPipeline.push(...buildMediaUsageSummaryLookups());

  itemPipeline.push({
    $addFields: {
      usageCount: mediaUsageCountExpression,

      isUsed: {
        $gt: [mediaUsageCountExpression, 0],
      },
    },
  });

  /*
   * ----------------------------------------------------------
   * FOLDER LOOKUP
   * ----------------------------------------------------------
   */

  itemPipeline.push({
    $lookup: {
      from: MediaFolder.collection.name,
      localField: 'folder',
      foreignField: '_id',
      as: 'folder',
    },
  });

  itemPipeline.push({
    $unwind: {
      path: '$folder',
      preserveNullAndEmptyArrays: true,
    },
  });

  /*
   * ----------------------------------------------------------
   * UPLOADED BY LOOKUP
   * ----------------------------------------------------------
   */

  itemPipeline.push({
    $lookup: {
      from: User.collection.name,
      localField: 'uploadedBy',
      foreignField: '_id',
      as: 'uploadedBy',
    },
  });

  itemPipeline.push({
    $unwind: {
      path: '$uploadedBy',
      preserveNullAndEmptyArrays: true,
    },
  });

  /*
   * ----------------------------------------------------------
   * RESPONSE SHAPE
   * ----------------------------------------------------------
   */

  itemPipeline.push({
    $project: {
      _id: 1,
      publicId: 1,
      secureUrl: 1,
      resourceType: 1,
      format: 1,
      width: 1,
      height: 1,
      bytes: 1,
      altText: 1,
      createdAt: 1,
      updatedAt: 1,
      isUsed: 1,
      usageCount: 1,

      folder: {
        _id: '$folder._id',
        name: '$folder.name',
        slug: '$folder.slug',
        cloudinaryPath: '$folder.cloudinaryPath',
        isSystem: '$folder.isSystem',
        isActive: '$folder.isActive',
      },

      uploadedBy: {
        _id: '$uploadedBy._id',
        name: '$uploadedBy.name',
        email: '$uploadedBy.email',
      },
    },
  });

  /*
   * ----------------------------------------------------------
   * FACET
   * ----------------------------------------------------------
   *
   * Run the total count and paginated result in the same
   * aggregation pipeline.
   */

  pipeline.push({
    $facet: {
      items: itemPipeline,

      metadata: [
        {
          $count: 'total',
        },
      ],
    },
  });

  const [result] = await Media.aggregate(pipeline);

  const items = result?.items ?? [];
  const total = result?.metadata?.[0]?.total ?? 0;

  return {
    items,

    pagination: {
      page: normalizedPage,
      limit: normalizedLimit,
      total,
      totalPages: Math.ceil(total / normalizedLimit),
    },
  };
};

/*
 * ============================================================
 * GET MEDIA BY ID
 * ============================================================
 */

/**
 * Get a single media asset by ID.
 */
export const getMediaById = async (mediaId: string) => {
  if (!Types.ObjectId.isValid(mediaId)) {
    throw new Error('INVALID_MEDIA_ID');
  }

  const media = await Media.findById(mediaId);

  if (!media) {
    throw new Error('MEDIA_NOT_FOUND');
  }

  return populateMedia(media);
};

/*
 * ============================================================
 * UPDATE MEDIA
 * ============================================================
 */

/**
 * Update editable media metadata.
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

/*
 * ============================================================
 * MOVE MEDIA
 * ============================================================
 */

/**
 * Move an unused media asset to another MediaFolder.
 *
 * Business-referenced media cannot be moved because
 * business entities store mediaId together with the
 * Cloudinary publicId and URL snapshot.
 *
 * Operation order:
 *
 * 1. Validate source and target.
 * 2. Verify media exists.
 * 3. Verify media is unused.
 * 4. Move Cloudinary asset.
 * 5. Update MongoDB.
 * 6. If MongoDB update fails, attempt Cloudinary rollback.
 */
export const moveMedia = async (mediaId: string, targetFolderId: string) => {
  if (!Types.ObjectId.isValid(mediaId)) {
    throw new Error('INVALID_MEDIA_ID');
  }

  if (!Types.ObjectId.isValid(targetFolderId)) {
    throw new Error('INVALID_MEDIA_FOLDER_ID');
  }

  const media = await Media.findById(mediaId);

  if (!media) {
    throw new Error('MEDIA_NOT_FOUND');
  }

  const targetFolder = await getActiveMediaFolderById(targetFolderId);

  /*
   * Moving to the same folder is a no-op.
   */

  if (media.folder.toString() === targetFolder._id.toString()) {
    return populateMedia(media);
  }

  /*
   * Referenced media cannot be moved.
   */

  if (await isMediaInUse(media._id)) {
    throw new Error('MEDIA_IN_USE');
  }

  const oldPublicId = media.publicId;

  let movedCloudinaryPublicId: string | null = null;

  try {
    /*
     * Move the physical Cloudinary asset first.
     */

    const cloudinaryResult = await moveCloudinaryAsset(
      oldPublicId,
      targetFolder.cloudinaryPath,
      media.resourceType,
    );

    movedCloudinaryPublicId = cloudinaryResult.publicId;

    /*
     * Update MongoDB only after Cloudinary
     * successfully moves the asset.
     */

    media.publicId = cloudinaryResult.publicId;

    media.secureUrl = cloudinaryResult.secureUrl;

    media.folder = targetFolder._id;

    await media.save();

    return populateMedia(media);
  } catch (error) {
    /*
     * Cloudinary may have moved successfully while
     * MongoDB update failed.
     *
     * Attempt to restore the original Cloudinary location.
     */

    if (movedCloudinaryPublicId && movedCloudinaryPublicId !== oldPublicId) {
      try {
        const lastSlashIndex = oldPublicId.lastIndexOf('/');

        if (lastSlashIndex > 0) {
          const oldFolderPath = oldPublicId.substring(0, lastSlashIndex);

          await moveCloudinaryAsset(movedCloudinaryPublicId, oldFolderPath, media.resourceType);
        }
      } catch (rollbackError) {
        console.error('Failed to rollback Cloudinary media move:', {
          mediaId: media._id.toString(),
          oldPublicId,
          movedCloudinaryPublicId,
          rollbackError,
        });
      }
    }

    throw error;
  }
};

/*
 * ============================================================
 * GET MEDIA USAGE
 * ============================================================
 */

/**
 * Get all business entities currently using
 * a specific Media document.
 */
export const getMediaUsage = async (mediaId: string): Promise<MediaUsageResult> => {
  if (!Types.ObjectId.isValid(mediaId)) {
    throw new Error('INVALID_MEDIA_ID');
  }

  const media = await Media.findById(mediaId).select('_id');

  if (!media) {
    throw new Error('MEDIA_NOT_FOUND');
  }

  const [products, productVariants, bundles, categories, brands, banners, reviews, users] =
    await Promise.all([
      /*
       * --------------------------------------------------------
       * PRODUCTS
       * --------------------------------------------------------
       */

      Product.find({
        'images.mediaId': media._id,
      })
        .select('_id name')
        .lean(),

      /*
       * --------------------------------------------------------
       * PRODUCT VARIANTS
       * --------------------------------------------------------
       *
       * ProductVariant does not have a name field.
       * SKU is the correct unique display identifier.
       */

      ProductVariant.find({
        'images.mediaId': media._id,
      })
        .select('_id sku')
        .lean(),

      /*
       * --------------------------------------------------------
       * BUNDLES
       * --------------------------------------------------------
       */

      Bundle.find({
        'images.mediaId': media._id,
      })
        .select('_id name')
        .lean(),

      /*
       * --------------------------------------------------------
       * CATEGORIES
       * --------------------------------------------------------
       */

      Category.find({
        'image.mediaId': media._id,
      })
        .select('_id name')
        .lean(),

      /*
       * --------------------------------------------------------
       * BRANDS
       * --------------------------------------------------------
       */

      Brand.find({
        'logo.mediaId': media._id,
      })
        .select('_id name')
        .lean(),

      /*
       * --------------------------------------------------------
       * BANNERS
       * --------------------------------------------------------
       *
       * A banner can use the same Media asset as either:
       *
       * - desktopImage
       * - mobileImage
       */

      Banner.find({
        $or: [
          {
            'desktopImage.mediaId': media._id,
          },
          {
            'mobileImage.mediaId': media._id,
          },
        ],
      })
        .select('_id title')
        .lean(),

      /*
       * --------------------------------------------------------
       * REVIEWS
       * --------------------------------------------------------
       *
       * Review has no name/title field.
       * We expose the review ID as its stable identifier.
       */

      Review.find({
        'images.mediaId': media._id,
      })
        .select('_id')
        .lean(),

      /*
       * --------------------------------------------------------
       * USERS
       * --------------------------------------------------------
       */

      User.find({
        'profileImage.mediaId': media._id,
      })
        .select('_id name')
        .lean(),
    ]);

  const usage: MediaUsageResult['usage'] = {
    products: products.map((item) => ({
      id: item._id.toString(),
      name: item.name || `Product ${item._id.toString()}`,
    })),

    productVariants: productVariants.map((item) => ({
      id: item._id.toString(),
      name: item.sku,
    })),

    bundles: bundles.map((item) => ({
      id: item._id.toString(),
      name: item.name,
    })),

    categories: categories.map((item) => ({
      id: item._id.toString(),
      name: item.name,
    })),

    brands: brands.map((item) => ({
      id: item._id.toString(),
      name: item.name,
    })),

    banners: banners.map((item) => ({
      id: item._id.toString(),
      name: item.title,
    })),

    reviews: reviews.map((item) => ({
      id: item._id.toString(),
      name: `Review ${item._id.toString()}`,
    })),

    users: users.map((item) => ({
      id: item._id.toString(),
      name: item.name,
    })),
  };

  const isUsed = Object.values(usage).some((items) => items.length > 0);

  return {
    mediaId: media._id.toString(),
    isUsed,
    usage,
  };
};
