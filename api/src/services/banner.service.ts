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

const BANNER_MEDIA_FOLDER = 'niirola/banners';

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
  startAt?: Date | string;
  endAt?: Date | string;
}

interface GetAdminBannersQuery {
  page?: number;
  limit?: number;
  search?: string;
  placement?: BannerPlacement | 'all';
  status?: 'active' | 'inactive' | 'all';
}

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

const normalizeDate = (value?: Date | string | null): Date | undefined => {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error('INVALID_DATE');
  }

  return date;
};

/**
 * Resolve a Media Library item and create
 * a snapshot for the Banner document.
 */
const resolveBannerImage = async (image: BannerImageInput) => {
  if (!isValidObjectId(image.mediaId)) {
    throw new Error('INVALID_MEDIA_ID');
  }

  const media = await Media.findOne({
    _id: image.mediaId,
    folder: BANNER_MEDIA_FOLDER,
    resourceType: 'image',
  });

  if (!media) {
    throw new Error('INVALID_BANNER_MEDIA');
  }

  return {
    mediaId: media._id,
    url: media.secureUrl,
    publicId: media.publicId,
    alt: image.alt?.trim() || undefined,
  };
};

/**
 * Validate Banner CTA target.
 *
 * Important:
 * category can have two meanings:
 * 1. placement reference when placement === 'category'
 * 2. CTA target when linkType === 'category'
 */
const validateBannerTarget = async ({
  linkType,
  product,
  category,
  brand,
  customUrl,
}: BannerTargetInput) => {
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

/**
 * Validate category placement.
 *
 * A category banner must always belong to a category,
 * regardless of whether its CTA is product/category/brand/custom.
 */
const validateBannerPlacement = async ({
  placement,
  category,
}: {
  placement: BannerPlacement;
  category?: string;
}) => {
  if (!isValidPlacement(placement)) {
    throw new Error('INVALID_BANNER_PLACEMENT');
  }

  if (placement !== 'category') {
    return;
  }

  if (!isValidObjectId(category)) {
    throw new Error('BANNER_PLACEMENT_CATEGORY_REQUIRED');
  }

  const exists = await Category.exists({
    _id: category,
  });

  if (!exists) {
    throw new Error('CATEGORY_NOT_FOUND');
  }
};

/**
 * Validate schedule.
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

  if (normalizedStartAt && normalizedEndAt && normalizedEndAt <= normalizedStartAt) {
    throw new Error('BANNER_END_DATE_MUST_BE_AFTER_START_DATE');
  }

  return {
    startAt: normalizedStartAt,
    endAt: normalizedEndAt,
  };
};

/**
 * Create Banner
 */
export const createBanner = async (data: CreateBannerInput) => {
  const placement = data.placement;

  await validateBannerPlacement({
    placement,
    category: data.category,
  });

  await validateBannerTarget({
    linkType: data.linkType,
    product: data.product,
    category: data.category,
    brand: data.brand,
    customUrl: data.customUrl,
  });

  const { startAt, endAt } = validateBannerSchedule({
    startAt: data.startAt,
    endAt: data.endAt,
  });

  const desktopImage = await resolveBannerImage(data.desktopImage);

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
    product: data.product ? new Types.ObjectId(data.product) : undefined,
    category: data.category ? new Types.ObjectId(data.category) : undefined,
    brand: data.brand ? new Types.ObjectId(data.brand) : undefined,
    customUrl: data.customUrl?.trim(),
    placement,
    sortOrder: data.sortOrder ?? 0,
    isActive: data.isActive ?? true,
    startAt,
    endAt,
  });

  return banner;
};

/**
 * Public Banner list
 *
 * Returns only:
 * - active banners
 * - currently scheduled banners
 */
export const getBanners = async (placement?: BannerPlacement) => {
  const now = new Date();

  const filter: Record<string, unknown> = {
    isActive: true,
    $and: [
      {
        $or: [{ startAt: { $exists: false } }, { startAt: null }, { startAt: { $lte: now } }],
      },
      {
        $or: [{ endAt: { $exists: false } }, { endAt: null }, { endAt: { $gt: now } }],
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

/**
 * Public Banner details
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
        $or: [{ startAt: { $exists: false } }, { startAt: null }, { startAt: { $lte: now } }],
      },
      {
        $or: [{ endAt: { $exists: false } }, { endAt: null }, { endAt: { $gt: now } }],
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

/**
 * Admin Banner list
 */
export const getAdminBanners = async (query: GetAdminBannersQuery = {}) => {
  const page = Math.max(Number(query.page) || 1, 1);

  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100);

  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};

  if (query.search?.trim()) {
    const searchRegex = new RegExp(escapeRegex(query.search.trim()), 'i');

    filter.$or = [{ title: searchRegex }, { subtitle: searchRegex }, { description: searchRegex }];
  }

  if (query.placement && query.placement !== 'all') {
    if (!isValidPlacement(query.placement)) {
      throw new Error('INVALID_BANNER_PLACEMENT');
    }

    filter.placement = query.placement;
  }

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

/**
 * Admin Banner details
 */
export const getAdminBannerById = async (bannerId: string) => {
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

/**
 * Update Banner
 */
export const updateBanner = async (bannerId: string, data: UpdateBannerInput) => {
  if (!isValidObjectId(bannerId)) {
    throw new Error('INVALID_BANNER_ID');
  }

  const banner = await Banner.findById(bannerId);

  if (!banner) {
    throw new Error('BANNER_NOT_FOUND');
  }

  /**
   * Build final state first.
   *
   * This is important because PATCH only contains changed fields.
   * Business validation must run against the complete resulting state.
   */
  const finalPlacement = data.placement ?? banner.placement;

  const finalLinkType = data.linkType !== undefined ? data.linkType : banner.linkType;

  let finalProduct = data.product !== undefined ? data.product : banner.product?.toString();

  let finalCategory = data.category !== undefined ? data.category : banner.category?.toString();

  let finalBrand = data.brand !== undefined ? data.brand : banner.brand?.toString();

  let finalCustomUrl = data.customUrl !== undefined ? data.customUrl : banner.customUrl;

  /**
   * If linkType is explicitly changed, clear old CTA target.
   *
   * Category needs special handling because it may also be
   * required as the placement reference.
   */
  if (data.linkType !== undefined) {
    switch (data.linkType) {
      case 'product':
        finalProduct = data.product ?? undefined;
        finalBrand = undefined;
        finalCustomUrl = undefined;

        if (finalPlacement !== 'category') {
          finalCategory = undefined;
        }

        break;

      case 'category':
        finalProduct = undefined;
        finalBrand = undefined;
        finalCustomUrl = undefined;
        break;

      case 'brand':
        finalProduct = undefined;
        finalBrand = data.brand ?? undefined;
        finalCustomUrl = undefined;

        if (finalPlacement !== 'category') {
          finalCategory = undefined;
        }

        break;

      case 'custom':
        finalProduct = undefined;
        finalBrand = undefined;
        finalCustomUrl = data.customUrl ?? undefined;

        if (finalPlacement !== 'category') {
          finalCategory = undefined;
        }

        break;
    }
  }

  /**
   * If placement changes away from category,
   * category is no longer needed as placement reference.
   *
   * But if linkType === category, it remains the CTA target.
   */
  if (
    data.placement !== undefined &&
    data.placement !== 'category' &&
    finalLinkType !== 'category'
  ) {
    finalCategory = undefined;
  }

  /**
   * If placement changes to category and category was not
   * supplied, preserve the existing category reference.
   */
  if (finalPlacement === 'category' && !finalCategory) {
    throw new Error('BANNER_PLACEMENT_CATEGORY_REQUIRED');
  }

  await validateBannerPlacement({
    placement: finalPlacement,
    category: finalCategory,
  });

  await validateBannerTarget({
    linkType: finalLinkType,
    product: finalProduct,
    category: finalCategory,
    brand: finalBrand,
    customUrl: finalCustomUrl,
  });

  const finalStartAt = data.startAt !== undefined ? data.startAt : banner.startAt;

  const finalEndAt = data.endAt !== undefined ? data.endAt : banner.endAt;

  const { startAt, endAt } = validateBannerSchedule({
    startAt: finalStartAt,
    endAt: finalEndAt,
  });

  /**
   * Track old media so it can be removed only after
   * the Banner successfully points to the new media.
   */
  const oldDesktopMediaId = banner.desktopImage?.mediaId;

  const oldMobileMediaId = banner.mobileImage?.mediaId;

  let newDesktopImage;

  let newMobileImage;

  if (data.desktopImage) {
    newDesktopImage = await resolveBannerImage(data.desktopImage);
  }

  if (data.mobileImage !== undefined) {
    if (data.mobileImage) {
      newMobileImage = await resolveBannerImage(data.mobileImage);
    } else {
      newMobileImage = null;
    }
  }

  if (data.title !== undefined) {
    banner.title = data.title.trim();
  }

  if (data.subtitle !== undefined) {
    banner.subtitle = data.subtitle?.trim() || undefined;
  }

  if (data.description !== undefined) {
    banner.description = data.description?.trim() || undefined;
  }

  if (newDesktopImage) {
    banner.desktopImage = newDesktopImage;
  }

  if (data.mobileImage !== undefined) {
    banner.mobileImage = newMobileImage;
  }

  if (data.buttonText !== undefined) {
    banner.buttonText = data.buttonText?.trim() || undefined;
  }

  banner.linkType = finalLinkType;

  banner.product = finalProduct ? new Types.ObjectId(finalProduct) : undefined;

  banner.category = finalCategory ? new Types.ObjectId(finalCategory) : undefined;

  banner.brand = finalBrand ? new Types.ObjectId(finalBrand) : undefined;

  banner.customUrl = finalCustomUrl?.trim() || undefined;

  banner.placement = finalPlacement;

  if (data.sortOrder !== undefined) {
    banner.sortOrder = data.sortOrder;
  }

  if (data.isActive !== undefined) {
    banner.isActive = data.isActive;
  }

  banner.startAt = startAt;
  banner.endAt = endAt;

  await banner.save();

  /**
   * Delete old desktop media only when it was actually replaced.
   */
  if (
    data.desktopImage &&
    oldDesktopMediaId &&
    oldDesktopMediaId.toString() !== banner.desktopImage.mediaId.toString()
  ) {
    try {
      await deleteMedia(oldDesktopMediaId.toString());
    } catch (error) {
      console.error('Failed to delete old Banner desktop media:', {
        mediaId: oldDesktopMediaId.toString(),
        error,
      });
    }
  }

  /**
   * Delete old mobile media only when it was replaced/removed.
   */
  if (data.mobileImage !== undefined && oldMobileMediaId) {
    const newMobileMediaId = banner.mobileImage?.mediaId?.toString();

    if (!newMobileMediaId || newMobileMediaId !== oldMobileMediaId.toString()) {
      try {
        await deleteMedia(oldMobileMediaId.toString());
      } catch (error) {
        console.error('Failed to delete old Banner mobile media:', {
          mediaId: oldMobileMediaId.toString(),
          error,
        });
      }
    }
  }

  return Banner.findById(banner._id)
    .populate('product', 'name slug')
    .populate('category', 'name slug')
    .populate('brand', 'name slug')
    .lean();
};

/**
 * Deactivate Banner
 */
export const deactivateBanner = async (bannerId: string) => {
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

/**
 * Activate Banner
 */
export const activateBanner = async (bannerId: string) => {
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

  /**
   * Validate the current banner configuration before
   * allowing it to become active.
   */
  await validateBannerPlacement({
    placement: banner.placement,
    category: banner.category?.toString(),
  });

  await validateBannerTarget({
    linkType: banner.linkType,
    product: banner.product?.toString(),
    category: banner.category?.toString(),
    brand: banner.brand?.toString(),
    customUrl: banner.customUrl,
  });

  validateBannerSchedule({
    startAt: banner.startAt,
    endAt: banner.endAt,
  });

  banner.isActive = true;

  await banner.save();

  return banner;
};

/**
 * Delete Banner
 *
 * Banner itself owns its desktop/mobile Media references.
 * Therefore Banner must be deleted first, then Media.
 */
export const deleteBanner = async (bannerId: string) => {
  if (!isValidObjectId(bannerId)) {
    throw new Error('INVALID_BANNER_ID');
  }

  const banner = await Banner.findById(bannerId);

  if (!banner) {
    throw new Error('BANNER_NOT_FOUND');
  }

  const desktopMediaId = banner.desktopImage?.mediaId?.toString();

  const mobileMediaId = banner.mobileImage?.mediaId?.toString();

  await Banner.deleteOne({
    _id: banner._id,
  });

  /**
   * Desktop media
   */
  if (desktopMediaId) {
    try {
      await deleteMedia(desktopMediaId);
    } catch (error) {
      console.error('Failed to delete Banner desktop media:', {
        bannerId,
        mediaId: desktopMediaId,
        error,
      });
    }
  }

  /**
   * Mobile media
   */
  if (mobileMediaId && mobileMediaId !== desktopMediaId) {
    try {
      await deleteMedia(mobileMediaId);
    } catch (error) {
      console.error('Failed to delete Banner mobile media:', {
        bannerId,
        mediaId: mobileMediaId,
        error,
      });
    }
  }

  return {
    id: banner._id.toString(),
  };
};
