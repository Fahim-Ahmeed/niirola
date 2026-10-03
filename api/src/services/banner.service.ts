
import { Types } from 'mongoose';

import Banner, {
  BANNER_PLACEMENTS,
  BannerLinkType,
  BannerPlacement,
} from '../models/banner.model';

import { Product } from '../models/product.model';
import { Category } from '../models/category.model';
import { Brand } from '../models/brand.model';
import { Media } from '../models/media.model';
import { Bundle } from '../models/bundle.model';
import { ProductVariant } from '../models/product-variant.model';
import { deleteMedia } from './media.service';
import { getSystemMediaFolderBySlug } from './media-folder.service';
import {
  getActiveAppearance,
  getActiveAppearanceMap,
} from './storefront-appearance.service';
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
  products?: string[] | null;

  category?: string | null;
  categories?: string[] | null;

  bundle?: string | null;
  bundles?: string[] | null;

  brand?: string | null;
  brands?: string[] | null;

  customUrl?: string | null;

  placement?: BannerPlacement;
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
  products?: string[];

  category?: string;
  categories?: string[];

  bundle?: string;
  bundles?: string[];

  brand?: string;
  brands?: string[];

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
  products?: string[];

  category?: string;
  categories?: string[];

  bundle?: string;
  bundles?: string[];

  brand?: string;
  brands?: string[];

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
 * HELPERS
 * ============================================================
 */

const isValidObjectId = (
  value?: string | null,
): boolean => {
  return Boolean(
    value &&
      Types.ObjectId.isValid(value) &&
      new Types.ObjectId(value).toString() === value,
  );
};

const escapeRegex = (value: string): string => {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    '\\$&',
  );
};

const isValidPlacement = (
  placement: string,
): placement is BannerPlacement => {
  return BANNER_PLACEMENTS.includes(
    placement as BannerPlacement,
  );
};

const normalizeDate = (
  value?: Date | string | null,
): Date | undefined => {
  if (!value) {
    return undefined;
  }

  const date =
    value instanceof Date
      ? value
      : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error('INVALID_DATE');
  }

  return date;
};

const normalizeObjectIds = (
  ids?: string[] | null,
): Types.ObjectId[] => {
  if (!ids?.length) {
    return [];
  }

  return ids.map(
    (id) => new Types.ObjectId(id),
  );
};

const hasArrayValues = (
  values?: string[] | null,
): boolean => {
  return Boolean(
    values && values.length > 0,
  );
};

/*
 * ============================================================
 * SLUG
 * ============================================================
 *
 * Banner slugs are generated from the banner title.
 *
 * Example:
 *
 * Eid Sale
 *   → eid-sale
 *
 * Eid Sale (duplicate)
 *   → eid-sale-2
 *
 * The slug is generated only when a banner is created.
 * Existing slugs remain unchanged when the title is edited.
 */

const createSlug = (value: string): string => {
  const slug = value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug || 'banner';
};

const generateUniqueBannerSlug = async (
  title: string,
  excludeBannerId?: string,
): Promise<string> => {
  const baseSlug = createSlug(title);

  let slug = baseSlug;
  let counter = 2;

  while (true) {
    const filter: Record<string, unknown> = {
      slug,
    };

    if (excludeBannerId) {
      filter._id = {
        $ne: new Types.ObjectId(excludeBannerId),
      };
    }

    const exists = await Banner.exists(filter);

    if (!exists) {
      return slug;
    }

    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }
};

/*
 * ============================================================
 * MEDIA
 * ============================================================
 */

const resolveBannerImage = async (
  image: BannerImageInput,
) => {
  if (!isValidObjectId(image.mediaId)) {
    throw new Error('INVALID_MEDIA_ID');
  }

  const bannerFolder =
    await getSystemMediaFolderBySlug('banners');

  if (!bannerFolder) {
    throw new Error('INVALID_BANNER_MEDIA');
  }

  const media = await Media.findOne({
    _id: image.mediaId,
    folder: bannerFolder._id,
    resourceType: 'image',
  });

  if (!media) {
    throw new Error('INVALID_BANNER_MEDIA');
  }

  return {
    mediaId: media._id,
    url: media.secureUrl,
    publicId: media.publicId,
    alt:
      image.alt?.trim() ||
      media.altText,
  };
};

/*
 * ============================================================
 * TARGET EXISTENCE VALIDATION
 * ============================================================
 */

const validateSingleProduct = async (
  product?: string | null,
): Promise<void> => {
  if (!product) {
    throw new Error('BANNER_PRODUCT_REQUIRED');
  }

  if (!isValidObjectId(product)) {
    throw new Error('PRODUCT_NOT_FOUND');
  }

  const exists = await Product.exists({
    _id: product,
  });

  if (!exists) {
    throw new Error('PRODUCT_NOT_FOUND');
  }
};

const validateMultipleProducts = async (
  products?: string[] | null,
): Promise<void> => {
  if (!hasArrayValues(products)) {
    throw new Error('BANNER_PRODUCTS_REQUIRED');
  }

  const ids = products!;

  if (
    ids.some(
      (id) => !isValidObjectId(id),
    )
  ) {
    throw new Error('PRODUCT_NOT_FOUND');
  }

  const uniqueIds = new Set(
    ids.map((id) => id.toLowerCase()),
  );

  if (uniqueIds.size !== ids.length) {
    throw new Error(
      'DUPLICATE_PRODUCT_TARGET',
    );
  }

  const count =
    await Product.countDocuments({
      _id: {
        $in: normalizeObjectIds(ids),
      },
    });

  if (count !== ids.length) {
    throw new Error('PRODUCT_NOT_FOUND');
  }
};

const validateSingleCategory = async (
  category?: string | null,
): Promise<void> => {
  if (!category) {
    throw new Error('BANNER_CATEGORY_REQUIRED');
  }

  if (!isValidObjectId(category)) {
    throw new Error('CATEGORY_NOT_FOUND');
  }

  const exists = await Category.exists({
    _id: category,
  });

  if (!exists) {
    throw new Error('CATEGORY_NOT_FOUND');
  }
};

const validateMultipleCategories = async (
  categories?: string[] | null,
): Promise<void> => {
  if (!hasArrayValues(categories)) {
    throw new Error(
      'BANNER_CATEGORIES_REQUIRED',
    );
  }

  const ids = categories!;

  if (
    ids.some(
      (id) => !isValidObjectId(id),
    )
  ) {
    throw new Error('CATEGORY_NOT_FOUND');
  }

  const uniqueIds = new Set(
    ids.map((id) => id.toLowerCase()),
  );

  if (uniqueIds.size !== ids.length) {
    throw new Error(
      'DUPLICATE_CATEGORY_TARGET',
    );
  }

  const count =
    await Category.countDocuments({
      _id: {
        $in: normalizeObjectIds(ids),
      },
    });

  if (count !== ids.length) {
    throw new Error('CATEGORY_NOT_FOUND');
  }
};

const validateSingleBrand = async (
  brand?: string | null,
): Promise<void> => {
  if (!brand) {
    throw new Error('BANNER_BRAND_REQUIRED');
  }

  if (!isValidObjectId(brand)) {
    throw new Error('BRAND_NOT_FOUND');
  }

  const exists = await Brand.exists({
    _id: brand,
  });

  if (!exists) {
    throw new Error('BRAND_NOT_FOUND');
  }
};

const validateMultipleBrands = async (
  brands?: string[] | null,
): Promise<void> => {
  if (!hasArrayValues(brands)) {
    throw new Error(
      'BANNER_BRANDS_REQUIRED',
    );
  }

  const ids = brands!;

  if (
    ids.some(
      (id) => !isValidObjectId(id),
    )
  ) {
    throw new Error('BRAND_NOT_FOUND');
  }

  const uniqueIds = new Set(
    ids.map((id) => id.toLowerCase()),
  );

  if (uniqueIds.size !== ids.length) {
    throw new Error(
      'DUPLICATE_BRAND_TARGET',
    );
  }

  const count =
    await Brand.countDocuments({
      _id: {
        $in: normalizeObjectIds(ids),
      },
    });

  if (count !== ids.length) {
    throw new Error('BRAND_NOT_FOUND');
  }
};

const validateSingleBundle = async (
  bundle?: string | null,
): Promise<void> => {
  if (!bundle) {
    throw new Error('BANNER_BUNDLE_REQUIRED');
  }

  if (!isValidObjectId(bundle)) {
    throw new Error('BUNDLE_NOT_FOUND');
  }

  const exists = await Bundle.exists({
    _id: bundle,
  });

  if (!exists) {
    throw new Error('BUNDLE_NOT_FOUND');
  }
};

const validateMultipleBundles = async (
  bundles?: string[] | null,
): Promise<void> => {
  if (!hasArrayValues(bundles)) {
    throw new Error(
      'BANNER_BUNDLES_REQUIRED',
    );
  }

  const ids = bundles!;

  if (
    ids.some(
      (id) => !isValidObjectId(id),
    )
  ) {
    throw new Error('BUNDLE_NOT_FOUND');
  }

  const uniqueIds = new Set(
    ids.map((id) => id.toLowerCase()),
  );

  if (uniqueIds.size !== ids.length) {
    throw new Error(
      'DUPLICATE_BUNDLE_TARGET',
    );
  }

  const count =
    await Bundle.countDocuments({
      _id: {
        $in: normalizeObjectIds(ids),
      },
    });

  if (count !== ids.length) {
    throw new Error('BUNDLE_NOT_FOUND');
  }
};

/*
 * ============================================================
 * LINK TARGET VALIDATION
 * ============================================================
 */

const validateBannerTarget = async (
  target: BannerTargetInput,
): Promise<void> => {
  const {
    linkType,

    product,
    products,

    category,
    categories,

    bundle,
    bundles,

    brand,
    brands,

    customUrl,
  } = target;

  /*
   * ----------------------------------------------------------
   * NO LINK TYPE
   * ----------------------------------------------------------
   *
   * Category placement may have a category reference.
   * Brand placement may have a brand reference.
   */

  if (!linkType) {
    if (
      product ||
      hasArrayValues(products) ||
      bundle ||
      hasArrayValues(bundles) ||
      customUrl
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    if (
      category &&
      target.placement !== 'category'
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    if (
      hasArrayValues(categories) &&
      target.placement !== 'category'
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    if (
      brand &&
      target.placement !== 'brand'
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    if (
      hasArrayValues(brands) &&
      target.placement !== 'brand'
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    if (
      target.placement === 'category' &&
      category
    ) {
      await validateSingleCategory(
        category,
      );
    }

    if (
      target.placement === 'brand' &&
      brand
    ) {
      await validateSingleBrand(brand);
    }

    return;
  }

  /*
   * ----------------------------------------------------------
   * PRODUCT
   * ----------------------------------------------------------
   */

  if (linkType === 'product') {
    if (
      hasArrayValues(products) ||
      bundle ||
      hasArrayValues(bundles)
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    await validateSingleProduct(product);

    if (
      category &&
      target.placement !== 'category'
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    if (
      hasArrayValues(categories) &&
      target.placement !== 'category'
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    if (
      brand &&
      target.placement !== 'brand'
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    if (
      hasArrayValues(brands) &&
      target.placement !== 'brand'
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    if (customUrl) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    return;
  }

  /*
   * ----------------------------------------------------------
   * PRODUCTS
   * ----------------------------------------------------------
   */

  if (linkType === 'products') {
    if (
      product ||
      bundle ||
      hasArrayValues(bundles)
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    await validateMultipleProducts(
      products,
    );

    if (
      category &&
      target.placement !== 'category'
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    if (
      hasArrayValues(categories) &&
      target.placement !== 'category'
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    if (
      brand &&
      target.placement !== 'brand'
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    if (
      hasArrayValues(brands) &&
      target.placement !== 'brand'
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    if (customUrl) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    return;
  }

  /*
   * ----------------------------------------------------------
   * CATEGORY
   * ----------------------------------------------------------
   */

  if (linkType === 'category') {
    if (
      hasArrayValues(categories)
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    await validateSingleCategory(
      category,
    );

    if (
      product ||
      hasArrayValues(products) ||
      bundle ||
      hasArrayValues(bundles) ||
      brand ||
      hasArrayValues(brands) ||
      customUrl
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    return;
  }

  /*
   * ----------------------------------------------------------
   * CATEGORIES
   * ----------------------------------------------------------
   */

  if (linkType === 'categories') {
    if (category) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    await validateMultipleCategories(
      categories,
    );

    if (
      product ||
      hasArrayValues(products) ||
      bundle ||
      hasArrayValues(bundles) ||
      brand ||
      hasArrayValues(brands) ||
      customUrl
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    return;
  }

  /*
   * ----------------------------------------------------------
   * BUNDLE
   * ----------------------------------------------------------
   */

  if (linkType === 'bundle') {
    if (hasArrayValues(bundles)) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    await validateSingleBundle(bundle);

    if (
      product ||
      hasArrayValues(products) ||
      (category &&
        target.placement !== 'category') ||
      (hasArrayValues(categories) &&
        target.placement !== 'category') ||
      brand ||
      hasArrayValues(brands) ||
      customUrl
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    return;
  }

  /*
   * ----------------------------------------------------------
   * BUNDLES
   * ----------------------------------------------------------
   */

  if (linkType === 'bundles') {
    if (bundle) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    await validateMultipleBundles(
      bundles,
    );

    if (
      product ||
      hasArrayValues(products) ||
      (category &&
        target.placement !== 'category') ||
      (hasArrayValues(categories) &&
        target.placement !== 'category') ||
      brand ||
      hasArrayValues(brands) ||
      customUrl
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    return;
  }

  /*
   * ----------------------------------------------------------
   * BRAND
   * ----------------------------------------------------------
   */

  if (linkType === 'brand') {
    if (hasArrayValues(brands)) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    await validateSingleBrand(brand);

    if (
      product ||
      hasArrayValues(products) ||
      (category &&
        target.placement !== 'category') ||
      (hasArrayValues(categories) &&
        target.placement !== 'category') ||
      bundle ||
      hasArrayValues(bundles) ||
      customUrl
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    return;
  }

  /*
   * ----------------------------------------------------------
   * BRANDS
   * ----------------------------------------------------------
   */

  if (linkType === 'brands') {
    if (brand) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    await validateMultipleBrands(
      brands,
    );

    if (
      product ||
      hasArrayValues(products) ||
      (category &&
        target.placement !== 'category') ||
      (hasArrayValues(categories) &&
        target.placement !== 'category') ||
      bundle ||
      hasArrayValues(bundles) ||
      customUrl
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    return;
  }

  /*
   * ----------------------------------------------------------
   * CUSTOM
   * ----------------------------------------------------------
   */

  if (linkType === 'custom') {
    if (!customUrl?.trim()) {
      throw new Error(
        'BANNER_CUSTOM_URL_REQUIRED',
      );
    }

    if (
      product ||
      hasArrayValues(products) ||
      (category &&
        target.placement !== 'category') ||
      (hasArrayValues(categories) &&
        target.placement !== 'category') ||
      bundle ||
      hasArrayValues(bundles) ||
      brand ||
      hasArrayValues(brands)
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }

    return;
  }

  throw new Error(
    'INVALID_BANNER_LINK_TYPE',
  );
};

/*
 * ============================================================
 * PLACEMENT VALIDATION
 * ============================================================
 */

const validateBannerPlacement = async (
  placement: string,
  target: BannerTargetInput,
): Promise<void> => {
  if (!isValidPlacement(placement)) {
    throw new Error(
      'INVALID_BANNER_PLACEMENT',
    );
  }

  if (placement === 'category') {
    await validateSingleCategory(
      target.category,
    );

    if (
      hasArrayValues(target.categories) &&
      target.linkType !== 'categories'
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }
  }

  if (placement === 'brand') {
    await validateSingleBrand(
      target.brand,
    );

    if (
      hasArrayValues(target.brands) &&
      target.linkType !== 'brands'
    ) {
      throw new Error(
        'INVALID_BANNER_LINK_TYPE',
      );
    }
  }
};

/*
 * ============================================================
 * SCHEDULE
 * ============================================================
 */

const validateSchedule = (
  startAt?: Date | string | null,
  endAt?: Date | string | null,
): void => {
  const start = normalizeDate(startAt);
  const end = normalizeDate(endAt);

  if (!start || !end) {
    return;
  }

  if (end <= start) {
    throw new Error(
      'BANNER_END_DATE_MUST_BE_AFTER_START_DATE',
    );
  }
};

/*
 * ============================================================
 * CREATE
 * ============================================================
 */

export const createBanner = async (
  data: CreateBannerInput,
) => {
  const {
    title,
    subtitle,
    description,

    desktopImage,
    mobileImage,

    buttonText,

    linkType,

    product,
    products,

    category,
    categories,

    bundle,
    bundles,

    brand,
    brands,

    customUrl,

    placement,

    sortOrder = 0,
    isActive = true,

    startAt,
    endAt,
  } = data;

  await validateBannerPlacement(
    placement,
    {
      linkType,

      product,
      products,

      category,
      categories,

      bundle,
      bundles,

      brand,
      brands,

      customUrl,

      placement,
    },
  );

  await validateBannerTarget({
    linkType,

    product,
    products,

    category,
    categories,

    bundle,
    bundles,

    brand,
    brands,

    customUrl,

    placement,
  });

  validateSchedule(
    startAt,
    endAt,
  );

  const resolvedDesktopImage =
    await resolveBannerImage(
      desktopImage,
    );

  const resolvedMobileImage =
    mobileImage
      ? await resolveBannerImage(
          mobileImage,
        )
      : undefined;
const slug = await generateUniqueBannerSlug(title);
  try {
    const banner = await Banner.create({
      title: title.trim(),
      slug,
      subtitle:
        subtitle?.trim() || undefined,

      description:
        description?.trim() || undefined,

      desktopImage:
        resolvedDesktopImage,

      mobileImage:
        resolvedMobileImage,

      buttonText:
        buttonText?.trim() || undefined,

      linkType,

      product:
        linkType === 'product'
          ? new Types.ObjectId(product)
          : undefined,

      products:
        linkType === 'products'
          ? normalizeObjectIds(products)
          : undefined,

      category:
        category
          ? new Types.ObjectId(category)
          : undefined,

      categories:
        linkType === 'categories'
          ? normalizeObjectIds(categories)
          : undefined,

      bundle:
        linkType === 'bundle'
          ? new Types.ObjectId(bundle)
          : undefined,

      bundles:
        linkType === 'bundles'
          ? normalizeObjectIds(bundles)
          : undefined,

      brand:
        brand
          ? new Types.ObjectId(brand)
          : undefined,

      brands:
        linkType === 'brands'
          ? normalizeObjectIds(brands)
          : undefined,

      customUrl:
        linkType === 'custom'
          ? customUrl?.trim()
          : undefined,

      placement,

      sortOrder,
      isActive,

      startAt:
        normalizeDate(startAt),

      endAt:
        normalizeDate(endAt),
    });

    return banner;
  } catch (error) {
    /*
     * If database creation fails after media resolution,
     * remove newly resolved media to avoid orphaned files.
     */

    await deleteMedia(
      resolvedDesktopImage.mediaId.toString(),
    ).catch(() => undefined);

    if (resolvedMobileImage) {
      await deleteMedia(
        resolvedMobileImage.mediaId.toString(),
      ).catch(() => undefined);
    }

    throw error;
  }
};

/*
 * ============================================================
 * PUBLIC BANNERS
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
          { startAt: null },
          { startAt: { $lte: now } },
        ],
      },
      {
        $or: [
          { endAt: null },
          { endAt: { $gte: now } },
        ],
      },
    ],
  };

  if (placement) {
    filter.placement = placement;
  }

  const banners = await Banner.find(filter)
    .populate(
      'product',
      'name slug images',
    )
    .populate(
      'products',
      'name slug images',
    )
    .populate(
      'category',
      'name slug',
    )
    .populate(
      'categories',
      'name slug',
    )
    .populate(
      'bundle',
      'name slug images',
    )
    .populate(
      'bundles',
      'name slug images',
    )
    .populate(
      'brand',
      'name slug logo',
    )
    .populate(
      'brands',
      'name slug logo',
    )
    .sort({
      sortOrder: 1,
      createdAt: -1,
    });

  const appearanceMap =
    await getActiveAppearanceMap(
      'banner',
      banners.map((banner) => banner._id),
    );

  return banners.map((banner) => {
    const bannerData = banner.toObject() as Record<
      string,
      unknown
    >;

    bannerData.appearance =
      appearanceMap.get(
        banner._id.toString(),
      ) ?? null;

    return bannerData;
  });
};


/*
 * ============================================================
 * GET ACTIVE BANNER BY SLUG
 * ============================================================
 *
 * Used by customer collection pages.
 *
 * Only active banners are returned.
 * Scheduled banners must also be currently visible.
 */

/*
 * ============================================================
 * GET ACTIVE BANNER BY SLUG
 * ============================================================
 *
 * Used by customer dynamic collection pages.
 *
 * For collection targets:
 *
 * products   -> complete active products + representative variant
 * bundles    -> complete active bundles + populated variants
 * categories -> category references
 * brands     -> brand references
 *
 * Existing Product APIs are not modified.
 */


export const getBannerBySlug = async (
  slug: string,
) => {
  const normalizedSlug = slug.trim().toLowerCase();

  if (!normalizedSlug) {
    throw new Error('INVALID_BANNER_SLUG');
  }

  const now = new Date();

  const banner = await Banner.findOne({
    slug: normalizedSlug,
    isActive: true,
    $and: [
      {
        $or: [
          { startAt: null },
          { startAt: { $lte: now } },
        ],
      },
      {
        $or: [
          { endAt: null },
          { endAt: { $gte: now } },
        ],
      },
    ],
  })
    .populate('product', 'name slug')
    .populate('category', 'name slug description image')
    .populate('brand', 'name slug description logo')
    .populate('bundle', 'name slug')
    .populate('categories', 'name slug description image')
    .populate('brands', 'name slug description logo');

  if (!banner) {
    throw new Error('BANNER_NOT_FOUND');
  }

  /*
   * ============================================================
   * COLLECTION PRODUCTS
   * ============================================================
   */

  let hydratedProducts: unknown[] | undefined;

  if (
    banner.linkType === 'products' &&
    banner.products?.length
  ) {
    const productIds = banner.products.map(
      (product) => product._id,
    );

    const products = await Product.find({
      _id: {
        $in: productIds,
      },
      status: 'active',
    })
      .populate('brand', 'name slug logo')
      .populate('category', 'name slug')
      .lean();

    /*
     * ----------------------------------------------------------
     * ACTIVE + IN-STOCK VARIANTS
     * ----------------------------------------------------------
     */

    const variants = await ProductVariant.find({
      product: {
        $in: productIds,
      },
      isActive: true,
      stockQuantity: {
        $gt: 0,
      },
    })
      .select('-buyingPrice')
      .sort({
        createdAt: -1,
      })
      .lean();

    /*
     * ----------------------------------------------------------
     * GROUP VARIANTS BY PRODUCT
     * ----------------------------------------------------------
     */

    const variantsByProduct = new Map<
      string,
      typeof variants
    >();

    for (const variant of variants) {
      const productId = variant.product.toString();

      const existing =
        variantsByProduct.get(productId);

      if (existing) {
        existing.push(variant);
      } else {
        variantsByProduct.set(productId, [variant]);
      }
    }

    /*
     * ----------------------------------------------------------
     * BUILD PRODUCTS WITH REPRESENTATIVE VARIANT
     * ----------------------------------------------------------
     */

    const productsWithVariants = products
      .map((product) => {
        const productVariants =
          variantsByProduct.get(
            product._id.toString(),
          ) ?? [];

        /*
         * Product must have at least one active,
         * in-stock variant.
         */

        if (productVariants.length === 0) {
          return null;
        }

        /*
         * Lowest effective selling price.
         */

        const representativeVariant =
          productVariants.reduce(
            (lowest, current) => {
              const lowestPrice =
                lowest.discountPrice != null &&
                lowest.discountPrice < lowest.price
                  ? lowest.discountPrice
                  : lowest.price;

              const currentPrice =
                current.discountPrice != null &&
                current.discountPrice < current.price
                  ? current.discountPrice
                  : current.price;

              return currentPrice < lowestPrice
                ? current
                : lowest;
            },
          );

        return {
          ...product,
          representativeVariant,
        };
      })
      .filter(
        (
          product,
        ): product is NonNullable<typeof product> =>
          product !== null,
      );

    /*
     * ----------------------------------------------------------
     * PRESERVE ADMIN SELECTED ORDER
     * ----------------------------------------------------------
     */

    const productMap = new Map(
      productsWithVariants.map((product) => [
        product._id.toString(),
        product,
      ]),
    );

    hydratedProducts = banner.products
      .map((reference) =>
        productMap.get(reference._id.toString()),
      )
      .filter(
        (
          product,
        ): product is NonNullable<typeof product> =>
          product !== undefined,
      );
  }

  /*
   * ============================================================
   * COLLECTION BUNDLES
   * ============================================================
   */

  let hydratedBundles: unknown[] | undefined;

  if (
    banner.linkType === 'bundles' &&
    banner.bundles?.length
  ) {
    const bundleIds = banner.bundles.map(
      (bundle) => bundle._id,
    );

    const bundles = await Bundle.find({
      _id: {
        $in: bundleIds,
      },
      status: 'active',
      $and: [
        {
          $or: [
            { startAt: null },
            { startAt: { $lte: now } },
          ],
        },
        {
          $or: [
            { endAt: null },
            { endAt: { $gte: now } },
          ],
        },
      ],
    })
      .populate({
        path: 'items.productVariant',
        select:
          'product sku price discountPrice stockQuantity lowStockThreshold unitName weight attributes images isActive',
        populate: {
          path: 'product',
          select: 'name slug images status',
        },
      })
      .lean();

    /*
     * ----------------------------------------------------------
     * PRESERVE ADMIN SELECTED ORDER
     * ----------------------------------------------------------
     */

    const bundleMap = new Map(
      bundles.map((bundle) => [
        bundle._id.toString(),
        bundle,
      ]),
    );

    hydratedBundles = banner.bundles
      .map((reference) =>
        bundleMap.get(reference._id.toString()),
      )
      .filter(
        (
          bundle,
        ): bundle is NonNullable<typeof bundle> =>
          bundle !== undefined,
      );
  }

  /*
   * ============================================================
   * PUBLIC RESPONSE
   * ============================================================
   *
   * IMPORTANT:
   *
   * Do NOT use banner.set('products', ...)
   * or banner.set('bundles', ...).
   *
   * Banner schema stores ObjectId references.
   * We create a plain response object so the hydrated
   * Product / Bundle objects are returned as-is.
   */

  const bannerData = banner.toObject() as Record<
    string,
    unknown
  >;

  if (hydratedProducts !== undefined) {
    bannerData.products = hydratedProducts;
  }

  if (hydratedBundles !== undefined) {
    bannerData.bundles = hydratedBundles;
  }
const appearance =
  await getActiveAppearance(
    'banner',
    banner._id,
  );

bannerData.appearance =
  appearance ?? null;
  return bannerData;
};

/*
 * ============================================================
 * PUBLIC BANNER BY ID
 * ============================================================
 */

export const getBannerById = async (
  bannerId: string,
) => {
  if (!isValidObjectId(bannerId)) {
    throw new Error(
      'BANNER_NOT_FOUND',
    );
  }

  const banner = await Banner.findOne({
    _id: bannerId,
    isActive: true,
  })
    .populate(
      'product',
      'name slug images',
    )
    .populate(
      'products',
      'name slug images',
    )
    .populate(
      'category',
      'name slug',
    )
    .populate(
      'categories',
      'name slug',
    )
    .populate(
      'bundle',
      'name slug images',
    )
    .populate(
      'bundles',
      'name slug images',
    )
    .populate(
      'brand',
      'name slug logo',
    )
    .populate(
      'brands',
      'name slug logo',
    );

if (!banner) {
  throw new Error(
    'BANNER_NOT_FOUND',
  );
}

const bannerData = banner.toObject() as Record<
  string,
  unknown
>;

const appearance =
  await getActiveAppearance(
    'banner',
    banner._id,
  );

bannerData.appearance =
  appearance ?? null;

return bannerData;
};

/*
 * ============================================================
 * ADMIN BANNERS
 * ============================================================
 */

export const getAdminBanners = async (
  query: GetAdminBannersQuery,
) => {
  const {
    page = 1,
    limit = 20,
    search,
    placement = 'all',
    status = 'all',
  } = query;

  const filter: Record<string, unknown> = {};

  /*
   * Placement
   */

  if (placement !== 'all') {
    filter.placement = placement;
  }

  /*
   * Status
   */

  if (status === 'active') {
    filter.isActive = true;
  }

  if (status === 'inactive') {
    filter.isActive = false;
  }

  /*
   * Search
   */

  if (search?.trim()) {
    const searchRegex = new RegExp(
      escapeRegex(search.trim()),
      'i',
    );

    filter.$or = [
      { title: searchRegex },
      { subtitle: searchRegex },
      { description: searchRegex },
      { buttonText: searchRegex },
    ];
  }

  const skip =
    (page - 1) * limit;

  const [banners, total] =
    await Promise.all([
      Banner.find(filter)
        .populate(
          'product',
          'name slug',
        )
        .populate(
          'products',
          'name slug',
        )
        .populate(
          'category',
          'name slug',
        )
        .populate(
          'categories',
          'name slug',
        )
        .populate(
          'bundle',
          'name slug',
        )
        .populate(
          'bundles',
          'name slug',
        )
        .populate(
          'brand',
          'name slug logo',
        )
        .populate(
          'brands',
          'name slug logo',
        )
        .sort({
          sortOrder: 1,
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Banner.countDocuments(filter),
    ]);

  const totalPages =
    Math.ceil(total / limit);

  return {
    banners,

    pagination: {
      page,
      limit,
      total,
      totalPages,

      hasNextPage:
        page < totalPages,

      hasPrevPage:
        page > 1,
    },
  };
};

/*
 * ============================================================
 * ADMIN BANNER BY ID
 * ============================================================
 */

export const getAdminBannerById =
  async (bannerId: string) => {
    if (!isValidObjectId(bannerId)) {
      throw new Error(
        'BANNER_NOT_FOUND',
      );
    }

    const banner =
      await Banner.findById(bannerId)
        .populate(
          'product',
          'name slug',
        )
        .populate(
          'products',
          'name slug',
        )
        .populate(
          'category',
          'name slug',
        )
        .populate(
          'categories',
          'name slug',
        )
        .populate(
          'bundle',
          'name slug',
        )
        .populate(
          'bundles',
          'name slug',
        )
        .populate(
          'brand',
          'name slug logo',
        )
        .populate(
          'brands',
          'name slug logo',
        );

    if (!banner) {
      throw new Error(
        'BANNER_NOT_FOUND',
      );
    }

    return banner;
  };

/*
 * ============================================================
 * UPDATE
 * ============================================================
 */

export const updateBanner = async (
  bannerId: string,
  data: UpdateBannerInput,
) => {
  if (!isValidObjectId(bannerId)) {
    throw new Error(
      'BANNER_NOT_FOUND',
    );
  }

  const banner =
    await Banner.findById(bannerId);

  if (!banner) {
    throw new Error(
      'BANNER_NOT_FOUND',
    );
  }

  /*
   * ----------------------------------------------------------
   * FINAL VALUES
   * ----------------------------------------------------------
   */

  const finalPlacement =
    data.placement ??
    banner.placement;

  const finalLinkType =
    data.linkType !== undefined
      ? data.linkType
      : banner.linkType;

  const finalProduct =
    data.product !== undefined
      ? data.product
      : banner.product?.toString();

  const finalProducts =
    data.products !== undefined
      ? data.products
      : banner.products?.map(
          (id) => id.toString(),
        );

  const finalCategory =
    data.category !== undefined
      ? data.category
      : banner.category?.toString();

  const finalCategories =
    data.categories !== undefined
      ? data.categories
      : banner.categories?.map(
          (id) => id.toString(),
        );

  const finalBundle =
    data.bundle !== undefined
      ? data.bundle
      : banner.bundle?.toString();

  const finalBundles =
    data.bundles !== undefined
      ? data.bundles
      : banner.bundles?.map(
          (id) => id.toString(),
        );

  const finalBrand =
    data.brand !== undefined
      ? data.brand
      : banner.brand?.toString();

  const finalBrands =
    data.brands !== undefined
      ? data.brands
      : banner.brands?.map(
          (id) => id.toString(),
        );

  const finalCustomUrl =
    data.customUrl !== undefined
      ? data.customUrl
      : banner.customUrl;

  /*
   * ----------------------------------------------------------
   * TARGET CLEANUP BASED ON LINK TYPE
   * ----------------------------------------------------------
   */

  let targetProduct:
    string | undefined;

  let targetProducts:
    string[] | undefined;

  let targetCategory:
    string | undefined;

  let targetCategories:
    string[] | undefined;

  let targetBundle:
    string | undefined;

  let targetBundles:
    string[] | undefined;

  let targetBrand:
    string | undefined;

  let targetBrands:
    string[] | undefined;

  let targetCustomUrl:
    string | undefined;

  if (finalLinkType === 'product') {
    targetProduct =
      finalProduct;

    /*
     * Keep category for category placement.
     */

    targetCategory =
      finalPlacement === 'category'
        ? finalCategory
        : undefined;

    targetBrand =
      finalPlacement === 'brand'
        ? finalBrand
        : undefined;
  }

  if (finalLinkType === 'products') {
    targetProducts =
      finalProducts;

    targetCategory =
      finalPlacement === 'category'
        ? finalCategory
        : undefined;

    targetBrand =
      finalPlacement === 'brand'
        ? finalBrand
        : undefined;
  }

  if (finalLinkType === 'category') {
    targetCategory =
      finalCategory;

    targetBrand =
      finalPlacement === 'brand'
        ? finalBrand
        : undefined;
  }

  if (finalLinkType === 'categories') {
    targetCategories =
      finalCategories;

    targetBrand =
      finalPlacement === 'brand'
        ? finalBrand
        : undefined;

    /*
     * Category placement still requires
     * singular category reference.
     */

    if (
      finalPlacement === 'category'
    ) {
      targetCategory =
        finalCategory;
    }
  }

  if (finalLinkType === 'bundle') {
    targetBundle =
      finalBundle;

    targetCategory =
      finalPlacement === 'category'
        ? finalCategory
        : undefined;

    targetBrand =
      finalPlacement === 'brand'
        ? finalBrand
        : undefined;
  }

  if (finalLinkType === 'bundles') {
    targetBundles =
      finalBundles;

    targetCategory =
      finalPlacement === 'category'
        ? finalCategory
        : undefined;

    targetBrand =
      finalPlacement === 'brand'
        ? finalBrand
        : undefined;
  }

  if (finalLinkType === 'brand') {
    targetBrand =
      finalBrand;

    targetCategory =
      finalPlacement === 'category'
        ? finalCategory
        : undefined;
  }

  if (finalLinkType === 'brands') {
    targetBrands =
      finalBrands;

    targetCategory =
      finalPlacement === 'category'
        ? finalCategory
        : undefined;

    /*
     * Brand placement still requires
     * singular brand reference.
     */

    if (
      finalPlacement === 'brand'
    ) {
      targetBrand =
        finalBrand;
    }
  }

  if (finalLinkType === 'custom') {
    targetCustomUrl =
      finalCustomUrl ?? undefined;

    targetCategory =
      finalPlacement === 'category'
        ? finalCategory
        : undefined;

    targetBrand =
      finalPlacement === 'brand'
        ? finalBrand
        : undefined;
  }

  /*
   * No CTA link type.
   */

  if (!finalLinkType) {
    targetCategory =
      finalPlacement === 'category'
        ? finalCategory
        : undefined;

    targetBrand =
      finalPlacement === 'brand'
        ? finalBrand
        : undefined;
  }

  /*
   * ----------------------------------------------------------
   * VALIDATION
   * ----------------------------------------------------------
   */

  await validateBannerPlacement(
    finalPlacement,
    {
      linkType: finalLinkType,

      product: targetProduct,
      products: targetProducts,

      category: targetCategory,
      categories: targetCategories,

      bundle: targetBundle,
      bundles: targetBundles,

      brand: targetBrand,
      brands: targetBrands,

      customUrl: targetCustomUrl,

      placement: finalPlacement,
    },
  );

  await validateBannerTarget({
    linkType: finalLinkType,

    product: targetProduct,
    products: targetProducts,

    category: targetCategory,
    categories: targetCategories,

    bundle: targetBundle,
    bundles: targetBundles,

    brand: targetBrand,
    brands: targetBrands,

    customUrl: targetCustomUrl,

    placement: finalPlacement,
  });

  validateSchedule(
    data.startAt !== undefined
      ? data.startAt
      : banner.startAt,

    data.endAt !== undefined
      ? data.endAt
      : banner.endAt,
  );
/*
 * ============================================================
 * SLUG
 * ============================================================
 *
 * Existing banner slugs remain stable.
 *
 * If an older banner does not have a slug yet,
 * generate one from its current/final title.
 */

if (!banner.slug) {
  banner.slug = await generateUniqueBannerSlug(
    data.title?.trim() || banner.title,
    bannerId,
  );
}
  /*
   * ----------------------------------------------------------
   * MEDIA
   * ----------------------------------------------------------
   */

  const oldDesktopMediaId =
    banner.desktopImage?.mediaId?.toString();

  const oldMobileMediaId =
    banner.mobileImage?.mediaId?.toString();

  let newDesktopImage =
    banner.desktopImage;

  let newMobileImage =
    banner.mobileImage;

  let desktopChanged = false;
  let mobileChanged = false;

  if (data.desktopImage) {
    newDesktopImage =
      await resolveBannerImage(
        data.desktopImage,
      );

    desktopChanged = true;
  }

  if (
    data.mobileImage !== undefined
  ) {
    if (data.mobileImage) {
      newMobileImage =
        await resolveBannerImage(
          data.mobileImage,
        );
    } else {
      newMobileImage =
        undefined;
    }

    mobileChanged = true;
  }

  /*
   * ----------------------------------------------------------
   * UPDATE DATA
   * ----------------------------------------------------------
   */

  if (data.title !== undefined) {
    banner.title =
      data.title.trim();
  }

  if (data.subtitle !== undefined) {
    banner.subtitle =
      data.subtitle.trim() ||
      undefined;
  }

  if (data.description !== undefined) {
    banner.description =
      data.description.trim() ||
      undefined;
  }

  if (data.buttonText !== undefined) {
    banner.buttonText =
      data.buttonText.trim() ||
      undefined;
  }

  banner.linkType =
    finalLinkType;

  banner.product =
    targetProduct
      ? new Types.ObjectId(
          targetProduct,
        )
      : undefined;

  banner.products =
    targetProducts?.length
      ? normalizeObjectIds(
          targetProducts,
        )
      : [];

  banner.category =
    targetCategory
      ? new Types.ObjectId(
          targetCategory,
        )
      : undefined;

  banner.categories =
    targetCategories?.length
      ? normalizeObjectIds(
          targetCategories,
        )
      : [];

  banner.bundle =
    targetBundle
      ? new Types.ObjectId(
          targetBundle,
        )
      : undefined;

  banner.bundles =
    targetBundles?.length
      ? normalizeObjectIds(
          targetBundles,
        )
      : [];

  banner.brand =
    targetBrand
      ? new Types.ObjectId(
          targetBrand,
        )
      : undefined;

  banner.brands =
    targetBrands?.length
      ? normalizeObjectIds(
          targetBrands,
        )
      : [];

  banner.customUrl =
    targetCustomUrl?.trim() ||
    undefined;

  banner.placement =
    finalPlacement;

  if (data.sortOrder !== undefined) {
    banner.sortOrder =
      data.sortOrder;
  }

  if (data.isActive !== undefined) {
    banner.isActive =
      data.isActive;
  }

  if (data.startAt !== undefined) {
    banner.startAt =
      normalizeDate(data.startAt);
  }

  if (data.endAt !== undefined) {
    banner.endAt =
      normalizeDate(data.endAt);
  }

  banner.desktopImage =
    newDesktopImage;

  banner.mobileImage =
    newMobileImage;

  try {
    await banner.save();
  } catch (error) {
    /*
     * If newly uploaded media was not saved,
     * remove it to prevent orphaned media.
     */

    if (desktopChanged) {
      await deleteMedia(
        newDesktopImage.mediaId.toString(),
      ).catch(() => undefined);
    }

    if (
      mobileChanged &&
      newMobileImage
    ) {
      await deleteMedia(
        newMobileImage.mediaId.toString(),
      ).catch(() => undefined);
    }

    throw error;
  }

  /*
   * ----------------------------------------------------------
   * OLD MEDIA CLEANUP
   * ----------------------------------------------------------
   */

  if (
    desktopChanged &&
    oldDesktopMediaId &&
    oldDesktopMediaId !==
      newDesktopImage.mediaId.toString()
  ) {
    await deleteMedia(
      oldDesktopMediaId,
    ).catch(() => undefined);
  }

  if (
    mobileChanged &&
    oldMobileMediaId &&
    oldMobileMediaId !==
      newMobileImage?.mediaId?.toString()
  ) {
    await deleteMedia(
      oldMobileMediaId,
    ).catch(() => undefined);
  }

  return banner;
};

/*
 * ============================================================
 * DEACTIVATE
 * ============================================================
 */

export const deactivateBanner =
  async (bannerId: string) => {
    if (!isValidObjectId(bannerId)) {
      throw new Error(
        'BANNER_NOT_FOUND',
      );
    }

    const banner =
      await Banner.findById(
        bannerId,
      );

    if (!banner) {
      throw new Error(
        'BANNER_NOT_FOUND',
      );
    }

    banner.isActive = false;

    await banner.save();

    return banner;
  };

/*
 * ============================================================
 * ACTIVATE
 * ============================================================
 */

export const activateBanner =
  async (bannerId: string) => {
    if (!isValidObjectId(bannerId)) {
      throw new Error(
        'BANNER_NOT_FOUND',
      );
    }

    const banner =
      await Banner.findById(
        bannerId,
      );

    if (!banner) {
      throw new Error(
        'BANNER_NOT_FOUND',
      );
    }

    await validateBannerPlacement(
      banner.placement,
      {
        linkType:
          banner.linkType,

        product:
          banner.product?.toString(),

        products:
          banner.products?.map(
            (id) => id.toString(),
          ),

        category:
          banner.category?.toString(),

        categories:
          banner.categories?.map(
            (id) => id.toString(),
          ),

        bundle:
          banner.bundle?.toString(),

        bundles:
          banner.bundles?.map(
            (id) => id.toString(),
          ),

        brand:
          banner.brand?.toString(),

        brands:
          banner.brands?.map(
            (id) => id.toString(),
          ),

        customUrl:
          banner.customUrl,

        placement:
          banner.placement,
      },
    );

    await validateBannerTarget({
      linkType:
        banner.linkType,

      product:
        banner.product?.toString(),

      products:
        banner.products?.map(
          (id) => id.toString(),
        ),

      category:
        banner.category?.toString(),

      categories:
        banner.categories?.map(
          (id) => id.toString(),
        ),

      bundle:
        banner.bundle?.toString(),

      bundles:
        banner.bundles?.map(
          (id) => id.toString(),
        ),

      brand:
        banner.brand?.toString(),

      brands:
        banner.brands?.map(
          (id) => id.toString(),
        ),

      customUrl:
        banner.customUrl,

      placement:
        banner.placement,
    });

    validateSchedule(
      banner.startAt,
      banner.endAt,
    );

    banner.isActive = true;

    await banner.save();

    return banner;
  };

/*
 * ============================================================
 * DELETE
 * ============================================================
 */

export const deleteBanner =
  async (bannerId: string) => {
    if (!isValidObjectId(bannerId)) {
      throw new Error(
        'BANNER_NOT_FOUND',
      );
    }

    const banner =
      await Banner.findById(
        bannerId,
      );

    if (!banner) {
      throw new Error(
        'BANNER_NOT_FOUND',
      );
    }

    const desktopMediaId =
      banner.desktopImage?.mediaId?.toString();

    const mobileMediaId =
      banner.mobileImage?.mediaId?.toString();

    await Banner.deleteOne({
      _id: bannerId,
    });

    if (desktopMediaId) {
      await deleteMedia(
        desktopMediaId,
      ).catch(() => undefined);
    }

    if (
      mobileMediaId &&
      mobileMediaId !== desktopMediaId
    ) {
      await deleteMedia(
        mobileMediaId,
      ).catch(() => undefined);
    }

    return {
      success: true,
    };
  };