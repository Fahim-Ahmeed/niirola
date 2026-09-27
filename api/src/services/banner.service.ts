import { Types } from 'mongoose';

import Banner, {
  BANNER_LINK_TYPES,
  BANNER_PLACEMENTS,
  BannerLinkType,
  BannerPlacement,
} from '../models/banner.model';

import { Product } from '../models/product.model';
import { Category } from '../models/category.model';
import { Brand } from '../models/brand.model';
import { Media } from '../models/media.model';

import { deleteMedia } from './media.service';
import { getSystemMediaFolderBySlug } from './media-folder.service';

/*
 * ============================================================
 * TYPES
 * ============================================================
 */

interface BannerImageInput {
  mediaId: string;
  url?: string;
  publicId?: string;
  alt?: string;
}

interface BannerTargetInput {
  linkType?: BannerLinkType | null;
  product?: string | null;
  category?: string | null;
  brand?: string | null;
  customUrl?: string | null;
}

interface CreateBannerInput {
  title: string;
  subtitle?: string;
  description?: string;

  desktopImage: BannerImageInput;
  mobileImage?: BannerImageInput | null;

  buttonText?: string;

  linkType?: BannerLinkType;
  product?: string;
  category?: string;
  brand?: string;
  customUrl?: string;

  placement: BannerPlacement;

  sortOrder?: number;
  isActive?: boolean;

  startAt?: Date | string;
  endAt?: Date | string;
}
interface UpdateBannerInput {
  title?: string;
  subtitle?: string;
  description?: string;
  desktopImage?: BannerImageInput;
  mobileImage?: BannerImageInput | null;
  buttonText?: string;
  linkType?: BannerLinkType;
  product?: string;
  category?: string;
  brand?: string;
  customUrl?: string;
  placement?: BannerPlacement;
  sortOrder?: number;
  isActive?: boolean;
  startAt?: Date | string | null;
  endAt?: Date | string | null;
}

interface GetAdminBannersQuery {
  page?: number;
  limit?: number;
  search?: string;
  placement?: BannerPlacement | 'all';
  status?: 'active' | 'inactive' | 'all';
}

/*
 * ============================================================
 * COMMON HELPERS
 * ============================================================
 */

const isValidObjectId = (id?: string | null): boolean => {
  return !!id && Types.ObjectId.isValid(id);
};

const escapeRegex = (value: string): string => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

const isValidPlacement = (value: string): value is BannerPlacement => {
  return (BANNER_PLACEMENTS as readonly string[]).includes(value);
};

const isValidLinkType = (value: string): value is BannerLinkType => {
  return (BANNER_LINK_TYPES as readonly string[]).includes(value);
};

const normalizeDate = (
  value?: Date | string | null,
): Date | undefined => {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error('INVALID_DATE');
  }

  return date;
};

/*
 * ============================================================
 * MEDIA RESOLUTION
 * ============================================================
 *
 * Banner media must belong to the protected system media
 * folder:
 *
 *   banners
 *
 * Client-provided URL/publicId are never trusted.
 * The values are resolved from the Media Library.
 * ============================================================
 */

const resolveBannerImage = async (image: BannerImageInput) => {
  if (!isValidObjectId(image.mediaId)) {
    throw new Error('INVALID_MEDIA_ID');
  }

  const bannerMediaFolder = await getSystemMediaFolderBySlug('banners');

  const media = await Media.findOne({
    _id: image.mediaId,
    folder: bannerMediaFolder._id,
    resourceType: 'image',
  })
    .select(
      '_id publicId secureUrl resourceType format width height bytes folder altText',
    )
    .lean();

  if (!media) {
    throw new Error('INVALID_BANNER_MEDIA');
  }

  return {
    mediaId: media._id,
    url: media.secureUrl,
    publicId: media.publicId,
    alt: image.alt?.trim() || media.altText || undefined,
  };
};

/*
 * ============================================================
 * BANNER CTA TARGET VALIDATION
 * ============================================================
 *
 * category can have two meanings:
 *
 * 1. placement === 'category'
 *    → category is the display/placement reference.
 *
 * 2. linkType === 'category'
 *    → category is the CTA target.
 *
 * Placement validation and CTA validation are therefore kept
 * separate.
 * ============================================================
 */

const validateBannerTarget = async ({
  linkType,
  product,
  category,
  brand,
  customUrl,
}: BannerTargetInput) => {
  /*
   * No linkType means the banner has no CTA.
   */
  if (!linkType) {
    return;
  }

  if (!isValidLinkType(linkType)) {
    throw new Error('INVALID_BANNER_LINK_TYPE');
  }

  switch (linkType) {
    case 'product': {
      if (!isValidObjectId(product)) {
        throw new Error('BANNER_PRODUCT_REQUIRED');
      }

      const exists = await Product.exists({
        _id: product,
      });

      if (!exists) {
        throw new Error('PRODUCT_NOT_FOUND');
      }

      break;
    }

    case 'category': {
      if (!isValidObjectId(category)) {
        throw new Error('BANNER_CATEGORY_REQUIRED');
      }

      const exists = await Category.exists({
        _id: category,
      });

      if (!exists) {
        throw new Error('CATEGORY_NOT_FOUND');
      }

      break;
    }

    case 'brand': {
      if (!isValidObjectId(brand)) {
        throw new Error('BANNER_BRAND_REQUIRED');
      }

      const exists = await Brand.exists({
        _id: brand,
      });

      if (!exists) {
        throw new Error('BRAND_NOT_FOUND');
      }

      break;
    }

    case 'custom': {
      if (!customUrl?.trim()) {
        throw new Error('BANNER_CUSTOM_URL_REQUIRED');
      }

      break;
    }
  }
};

/*
 * ============================================================
 * BANNER PLACEMENT VALIDATION
 * ============================================================
 *
 * A category-placement banner must always have a valid
 * category reference.
 *
 * This remains true even when its CTA points to:
 *
 * - product
 * - category
 * - brand
 * - custom URL
 * ============================================================
 */

const validateBannerPlacement = async ({
  placement,
  category,
  brand,
}: {
  placement: BannerPlacement;
  category?: string;
  brand?: string;
}) => {
  if (!isValidPlacement(placement)) {
    throw new Error('INVALID_BANNER_PLACEMENT');
  }

  /*
   * ----------------------------------------------------------
   * CATEGORY PLACEMENT
   * ----------------------------------------------------------
   *
   * A category banner must always have a valid category
   * reference.
   */

  if (placement === 'category') {
    if (!isValidObjectId(category)) {
      throw new Error('BANNER_PLACEMENT_CATEGORY_REQUIRED');
    }

    const exists = await Category.exists({
      _id: category,
    });

    if (!exists) {
      throw new Error('CATEGORY_NOT_FOUND');
    }

    return;
  }

  /*
   * ----------------------------------------------------------
   * BRAND PLACEMENT
   * ----------------------------------------------------------
   *
   * A brand banner must always have a valid brand reference.
   */

  if (placement === 'brand') {
    if (!isValidObjectId(brand)) {
      throw new Error('BANNER_PLACEMENT_BRAND_REQUIRED');
    }

    const exists = await Brand.exists({
      _id: brand,
    });

    if (!exists) {
      throw new Error('BRAND_NOT_FOUND');
    }

    return;
  }
};

/*
 * ============================================================
 * SCHEDULE VALIDATION
 * ============================================================
 */

const validateBannerSchedule = ({
  startAt,
  endAt,
}: {
  startAt?: Date | string | null;
  endAt?: Date | string | null;
}) => {
  const normalizedStartAt = normalizeDate(startAt);
  const normalizedEndAt = normalizeDate(endAt);

  if (
    normalizedStartAt &&
    normalizedEndAt &&
    normalizedEndAt <= normalizedStartAt
  ) {
    throw new Error('BANNER_END_DATE_MUST_BE_AFTER_START_DATE');
  }

  return {
    startAt: normalizedStartAt,
    endAt: normalizedEndAt,
  };
};

/*
 * ============================================================
 * CREATE BANNER
 * ============================================================
 */

export const createBanner = async (data: CreateBannerInput) => {
  const placement = data.placement;

  /*
   * Validate display placement first.
   */
 await validateBannerPlacement({
  placement,
  category: data.category,
  brand: data.brand,
});

  /*
   * Validate CTA target.
   */
  await validateBannerTarget({
    linkType: data.linkType,
    product: data.product,
    category: data.category,
    brand: data.brand,
    customUrl: data.customUrl,
  });

  /*
   * Validate schedule.
   */
  const { startAt, endAt } = validateBannerSchedule({
    startAt: data.startAt,
    endAt: data.endAt,
  });

  /*
   * Resolve desktop media from the protected banners folder.
   */
  const desktopImage = await resolveBannerImage(data.desktopImage);

  /*
   * Resolve optional mobile media.
   */
  let mobileImage = null;

  if (data.mobileImage) {
    mobileImage = await resolveBannerImage(data.mobileImage);
  }

  const banner = await Banner.create({
    title: data.title.trim(),

    subtitle: data.subtitle?.trim(),

    description: data.description?.trim(),

    desktopImage,

    mobileImage,

    buttonText: data.buttonText?.trim(),

    linkType: data.linkType,

    product: data.product
      ? new Types.ObjectId(data.product)
      : undefined,

    category: data.category
      ? new Types.ObjectId(data.category)
      : undefined,

    brand: data.brand
      ? new Types.ObjectId(data.brand)
      : undefined,

    customUrl: data.customUrl?.trim(),

    placement,

    sortOrder: data.sortOrder ?? 0,

    isActive: data.isActive ?? true,

    startAt,

    endAt,
  });

  return banner;
};

/*
 * ============================================================
 * PUBLIC BANNER LIST
 * ============================================================
 *
 * Returns only:
 *
 * - active banners
 * - currently scheduled banners
 * ============================================================
 */

export const getBanners = async (
  placement?: BannerPlacement,
) => {
  const now = new Date();

  const filter: Record<string, unknown> = {
    isActive: true,

    $and: [
      {
        $or: [
          { startAt: { $exists: false } },
          { startAt: null },
          { startAt: { $lte: now } },
        ],
      },

      {
        $or: [
          { endAt: { $exists: false } },
          { endAt: null },
          { endAt: { $gt: now } },
        ],
      },
    ],
  };

  if (placement) {
    if (!isValidPlacement(placement)) {
      throw new Error('INVALID_BANNER_PLACEMENT');
    }

    filter.placement = placement;
  }

  return Banner.find(filter)
    .populate('product', 'name slug')
    .populate('category', 'name slug')
    .populate('brand', 'name slug')
    .sort({
      sortOrder: 1,
      createdAt: -1,
    })
    .lean();
};

/*
 * ============================================================
 * PUBLIC BANNER DETAILS
 * ============================================================
 */

export const getBannerById = async (bannerId: string) => {
  if (!isValidObjectId(bannerId)) {
    throw new Error('INVALID_BANNER_ID');
  }

  const now = new Date();

  const banner = await Banner.findOne({
    _id: bannerId,

    isActive: true,

    $and: [
      {
        $or: [
          { startAt: { $exists: false } },
          { startAt: null },
          { startAt: { $lte: now } },
        ],
      },

      {
        $or: [
          { endAt: { $exists: false } },
          { endAt: null },
          { endAt: { $gt: now } },
        ],
      },
    ],
  })
    .populate('product', 'name slug')
    .populate('category', 'name slug')
    .populate('brand', 'name slug')
    .lean();

  if (!banner) {
    throw new Error('BANNER_NOT_FOUND');
  }

  return banner;
};

/*
 * ============================================================
 * ADMIN BANNER LIST
 * ============================================================
 */

export const getAdminBanners = async (
  query: GetAdminBannersQuery = {},
) => {
  const page = Math.max(Number(query.page) || 1, 1);

  const limit = Math.min(
    Math.max(Number(query.limit) || 10, 1),
    100,
  );

  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};

  /*
   * Search
   */
  if (query.search?.trim()) {
    const searchRegex = new RegExp(
      escapeRegex(query.search.trim()),
      'i',
    );

    filter.$or = [
      { title: searchRegex },
      { subtitle: searchRegex },
      { description: searchRegex },
    ];
  }

  /*
   * Placement filter
   */
  if (query.placement && query.placement !== 'all') {
    if (!isValidPlacement(query.placement)) {
      throw new Error('INVALID_BANNER_PLACEMENT');
    }

    filter.placement = query.placement;
  }

  /*
   * Active / inactive filter
   */
  if (query.status && query.status !== 'all') {
    filter.isActive = query.status === 'active';
  }

  const [items, total] = await Promise.all([
    Banner.find(filter)
      .populate('product', 'name slug')
      .populate('category', 'name slug')
      .populate('brand', 'name slug')
      .sort({
        sortOrder: 1,
        createdAt: -1,
      })
      .skip(skip)
      .limit(limit)
      .lean(),

    Banner.countDocuments(filter),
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
 * ADMIN BANNER DETAILS
 * ============================================================
 */

export const getAdminBannerById = async (
  bannerId: string,
) => {
  if (!isValidObjectId(bannerId)) {
    throw new Error('INVALID_BANNER_ID');
  }

  const banner = await Banner.findById(bannerId)
    .populate('product', 'name slug')
    .populate('category', 'name slug')
    .populate('brand', 'name slug')
    .lean();

  if (!banner) {
    throw new Error('BANNER_NOT_FOUND');
  }

  return banner;
};

/*
 * ============================================================
 * UPDATE BANNER
 * ============================================================
 *
 * PATCH is handled as:
 *
 * existing Banner
 *      +
 * update payload
 *      ↓
 * final state
 *      ↓
 * business validation
 *      ↓
 * save
 *
 * This prevents partial-update validation problems.
 * ============================================================
 */

export const updateBanner = async (
  bannerId: string,
  data: UpdateBannerInput,
) => {
  if (!isValidObjectId(bannerId)) {
    throw new Error('INVALID_BANNER_ID');
  }

  const banner = await Banner.findById(bannerId);

  if (!banner) {
    throw new Error('BANNER_NOT_FOUND');
  }

  /*
   * ----------------------------------------------------------
   * BUILD FINAL STATE
   * ----------------------------------------------------------
   */

  const finalPlacement =
    data.placement ?? banner.placement;

const finalLinkType =
    data.linkType !== undefined
      ? data.linkType
      : banner.linkType;

  let finalProduct =
    data.product !== undefined
      ? data.product
      : banner.product?.toString();

  let finalCategory =
    data.category !== undefined
      ? data.category
      : banner.category?.toString();

  let finalBrand =
    data.brand !== undefined
      ? data.brand
      : banner.brand?.toString();

  let finalCustomUrl =
    data.customUrl !== undefined
      ? data.customUrl
      : banner.customUrl;

  /*
   * ----------------------------------------------------------
   * HANDLE EXPLICIT LINK TYPE CHANGE
   * ----------------------------------------------------------
   */

  if (data.linkType !== undefined) {
    switch (data.linkType) {
      /*
       * ------------------------------------------------------
       * PRODUCT CTA
       * ------------------------------------------------------
       */

      case 'product':
        finalProduct =
          data.product ?? undefined;

        finalBrand = undefined;

        finalCustomUrl = undefined;

        /*
         * Category may remain only when it is the placement
         * reference for a category banner.
         */
        if (finalPlacement !== 'category') {
          finalCategory = undefined;
        }

        break;

      /*
       * ------------------------------------------------------
       * CATEGORY CTA
       * ------------------------------------------------------
       */

      case 'category':
        finalProduct = undefined;

        finalBrand = undefined;

        finalCustomUrl = undefined;

        /*
         * Existing category can be preserved if no new
         * category was supplied.
         */
        finalCategory =
          data.category ?? finalCategory;

        break;

      /*
       * ------------------------------------------------------
       * BRAND CTA
       * ------------------------------------------------------
       */

      case 'brand':
        finalProduct = undefined;

        finalBrand =
          data.brand ?? undefined;

        finalCustomUrl = undefined;

        /*
         * Category may remain only as category-placement
         * reference.
         */
        if (finalPlacement !== 'category') {
          finalCategory = undefined;
        }

        break;

      /*
       * ------------------------------------------------------
       * CUSTOM CTA
       * ------------------------------------------------------
       */

      case 'custom':
        finalProduct = undefined;

        finalBrand = undefined;

        finalCustomUrl =
          data.customUrl ?? undefined;

        /*
         * Category may remain only as category-placement
         * reference.
         */
        if (finalPlacement !== 'category') {
          finalCategory = undefined;
        }

        break;
    }
  }

  /*
   * ----------------------------------------------------------
   * PLACEMENT CHANGED AWAY FROM CATEGORY
   * ----------------------------------------------------------
   *
   * If category is not being used as a category CTA,
   * it is no longer needed.
   * ----------------------------------------------------------
   */

 if (
  data.placement !== undefined &&
  data.placement !== 'category' &&
  finalLinkType !== 'category'
) {
  finalCategory = undefined;
}

if (
  data.placement !== undefined &&
  data.placement !== 'brand' &&
  finalLinkType !== 'brand'
) {
  finalBrand = undefined;
}

  /*
   * ----------------------------------------------------------
   * CATEGORY PLACEMENT REQUIRES CATEGORY
   * ----------------------------------------------------------
   */

  if (
    finalPlacement === 'category' &&
    !finalCategory
  ) {
    throw new Error(
      'BANNER_PLACEMENT_CATEGORY_REQUIRED',
    );
  }

  /*
   * ----------------------------------------------------------
   * VALIDATE FINAL PLACEMENT
   * ----------------------------------------------------------
   */

 await validateBannerPlacement({
  placement: finalPlacement,
  category: finalCategory,
  brand: finalBrand,
});

  /*
   * ----------------------------------------------------------
   * VALIDATE FINAL CTA
   * ----------------------------------------------------------
   */

  await validateBannerTarget({
    linkType: finalLinkType,
    product: finalProduct,
    category: finalCategory,
    brand: finalBrand,
    customUrl: finalCustomUrl,
  });

  /*
   * ----------------------------------------------------------
   * VALIDATE FINAL SCHEDULE
   * ----------------------------------------------------------
   */

  const finalStartAt =
    data.startAt !== undefined
      ? data.startAt
      : banner.startAt;

  const finalEndAt =
    data.endAt !== undefined
      ? data.endAt
      : banner.endAt;

  const { startAt, endAt } =
    validateBannerSchedule({
      startAt: finalStartAt,
      endAt: finalEndAt,
    });

  /*
   * ----------------------------------------------------------
   * MEDIA REPLACEMENT
   * ----------------------------------------------------------
   *
   * Old media is deleted only after Banner successfully
   * points to the new media.
   * ----------------------------------------------------------
   */

  const oldDesktopMediaId =
    banner.desktopImage?.mediaId;

  const oldMobileMediaId =
    banner.mobileImage?.mediaId;

  let newDesktopImage;

  let newMobileImage;

  /*
   * New desktop image
   */
  if (data.desktopImage) {
    newDesktopImage =
      await resolveBannerImage(
        data.desktopImage,
      );
  }

  /*
   * New / removed mobile image
   */
  if (data.mobileImage !== undefined) {
    if (data.mobileImage) {
      newMobileImage =
        await resolveBannerImage(
          data.mobileImage,
        );
    } else {
      newMobileImage = null;
    }
  }

  /*
   * ----------------------------------------------------------
   * APPLY BASIC FIELDS
   * ----------------------------------------------------------
   */

  if (data.title !== undefined) {
    banner.title = data.title.trim();
  }

  if (data.subtitle !== undefined) {
    banner.subtitle =
      data.subtitle.trim() || undefined;
  }

  if (data.description !== undefined) {
    banner.description =
      data.description.trim() || undefined;
  }

  /*
   * Desktop image
   */
  if (newDesktopImage) {
    banner.desktopImage = newDesktopImage;
  }

  /*
   * Mobile image
   */
  if (data.mobileImage !== undefined) {
    banner.mobileImage = newMobileImage;
  }

  /*
   * CTA button text
   */
  if (data.buttonText !== undefined) {
    banner.buttonText =
      data.buttonText.trim() || undefined;
  }

  /*
   * Final CTA state
   */
  banner.linkType = finalLinkType;

  banner.product = finalProduct
    ? new Types.ObjectId(finalProduct)
    : undefined;

  banner.category = finalCategory
    ? new Types.ObjectId(finalCategory)
    : undefined;

  banner.brand = finalBrand
    ? new Types.ObjectId(finalBrand)
    : undefined;

  banner.customUrl =
    finalCustomUrl?.trim() || undefined;

  /*
   * Final placement
   */
  banner.placement = finalPlacement;

  /*
   * Display
   */
  if (data.sortOrder !== undefined) {
    banner.sortOrder = data.sortOrder;
  }

  if (data.isActive !== undefined) {
    banner.isActive = data.isActive;
  }

  /*
   * Schedule
   */
  banner.startAt = startAt;

  banner.endAt = endAt;

  /*
   * ----------------------------------------------------------
   * SAVE FIRST
   * ----------------------------------------------------------
   */

  await banner.save();

  /*
   * ----------------------------------------------------------
   * DELETE OLD DESKTOP MEDIA
   * ----------------------------------------------------------
   */

  if (
    data.desktopImage &&
    oldDesktopMediaId &&
    oldDesktopMediaId.toString() !==
      banner.desktopImage.mediaId.toString()
  ) {
    try {
      await deleteMedia(
        oldDesktopMediaId.toString(),
      );
    } catch (error) {
      console.error(
        'Failed to delete old Banner desktop media:',
        {
          mediaId:
            oldDesktopMediaId.toString(),
          error,
        },
      );
    }
  }

  /*
   * ----------------------------------------------------------
   * DELETE OLD MOBILE MEDIA
   * ----------------------------------------------------------
   */

  if (
    data.mobileImage !== undefined &&
    oldMobileMediaId
  ) {
    const newMobileMediaId =
      banner.mobileImage?.mediaId?.toString();

    if (
      !newMobileMediaId ||
      newMobileMediaId !==
        oldMobileMediaId.toString()
    ) {
      try {
        await deleteMedia(
          oldMobileMediaId.toString(),
        );
      } catch (error) {
        console.error(
          'Failed to delete old Banner mobile media:',
          {
            mediaId:
              oldMobileMediaId.toString(),
            error,
          },
        );
      }
    }
  }

  /*
   * ----------------------------------------------------------
   * RETURN UPDATED BANNER
   * ----------------------------------------------------------
   */

  return Banner.findById(banner._id)
    .populate('product', 'name slug')
    .populate('category', 'name slug')
    .populate('brand', 'name slug')
    .lean();
};

/*
 * ============================================================
 * DEACTIVATE BANNER
 * ============================================================
 */

export const deactivateBanner = async (
  bannerId: string,
) => {
  if (!isValidObjectId(bannerId)) {
    throw new Error('INVALID_BANNER_ID');
  }

  const banner = await Banner.findById(bannerId);

  if (!banner) {
    throw new Error('BANNER_NOT_FOUND');
  }

  if (!banner.isActive) {
    throw new Error('BANNER_ALREADY_INACTIVE');
  }

  banner.isActive = false;

  await banner.save();

  return banner;
};

/*
 * ============================================================
 * ACTIVATE BANNER
 * ============================================================
 */

export const activateBanner = async (
  bannerId: string,
) => {
  if (!isValidObjectId(bannerId)) {
    throw new Error('INVALID_BANNER_ID');
  }

  const banner = await Banner.findById(bannerId);

  if (!banner) {
    throw new Error('BANNER_NOT_FOUND');
  }

  if (banner.isActive) {
    throw new Error('BANNER_ALREADY_ACTIVE');
  }

  /*
   * Validate current placement configuration.
   */
 await validateBannerPlacement({
  placement: banner.placement,
  category: banner.category?.toString(),
  brand: banner.brand?.toString(),
});

  /*
   * Validate current CTA configuration.
   */
  await validateBannerTarget({
    linkType: banner.linkType,
    product: banner.product?.toString(),
    category: banner.category?.toString(),
    brand: banner.brand?.toString(),
    customUrl: banner.customUrl,
  });

  /*
   * Validate current schedule.
   */
  validateBannerSchedule({
    startAt: banner.startAt,
    endAt: banner.endAt,
  });

  banner.isActive = true;

  await banner.save();

  return banner;
};

/*
 * ============================================================
 * DELETE BANNER
 * ============================================================
 *
 * Banner owns its desktop/mobile media references.
 *
 * Therefore:
 *
 * 1. Delete Banner document first.
 * 2. Delete its Media references afterwards.
 * ============================================================
 */

export const deleteBanner = async (
  bannerId: string,
) => {
  if (!isValidObjectId(bannerId)) {
    throw new Error('INVALID_BANNER_ID');
  }

  const banner = await Banner.findById(bannerId);

  if (!banner) {
    throw new Error('BANNER_NOT_FOUND');
  }

  const desktopMediaId =
    banner.desktopImage?.mediaId?.toString();

  const mobileMediaId =
    banner.mobileImage?.mediaId?.toString();

  /*
   * Delete Banner first.
   */
  await Banner.deleteOne({
    _id: banner._id,
  });

  /*
   * ----------------------------------------------------------
   * DELETE DESKTOP MEDIA
   * ----------------------------------------------------------
   */

  if (desktopMediaId) {
    try {
      await deleteMedia(desktopMediaId);
    } catch (error) {
      console.error(
        'Failed to delete Banner desktop media:',
        {
          bannerId,
          mediaId: desktopMediaId,
          error,
        },
      );
    }
  }

  /*
   * ----------------------------------------------------------
   * DELETE MOBILE MEDIA
   * ----------------------------------------------------------
   */

  if (
    mobileMediaId &&
    mobileMediaId !== desktopMediaId
  ) {
    try {
      await deleteMedia(mobileMediaId);
    } catch (error) {
      console.error(
        'Failed to delete Banner mobile media:',
        {
          bannerId,
          mediaId: mobileMediaId,
          error,
        },
      );
    }
  }

  return {
    id: banner._id.toString(),
  };
};