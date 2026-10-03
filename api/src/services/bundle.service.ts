import { Types } from 'mongoose';

import { Bundle } from '../models/bundle.model';
import { ProductVariant } from '../models/product-variant.model';

import {
  getActiveAppearance,
  getActiveAppearanceMap,
} from './storefront-appearance.service';

import type {
  CreateBundleInput,
  UpdateBundleInput,
} from '../validators/bundle.validators';

/*
 * ============================================================
 * CONSTANTS
 * ============================================================
 */

const BUNDLE_NOT_FOUND = 'Bundle not found';
const VARIANT_NOT_FOUND = 'One or more product variants not found';
const INVALID_SELLING_PRICE =
  'Selling price cannot be greater than regular price';

/*
 * ============================================================
 * TYPES
 * ============================================================
 */

type BundleItemInput = CreateBundleInput['items'];

type BundleVariantForAvailability = {
  _id: Types.ObjectId;
  sku: string;
  stockQuantity: number;
  isActive: boolean;
};

/*
 * ============================================================
 * HELPERS
 * ============================================================
 */

const validateObjectId = (id: string, field = 'ID') => {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error(`Invalid ${field}`);
  }
};

/*
 * ============================================================
 * CALCULATE REGULAR PRICE
 * ============================================================
 *
 * regularPrice is calculated from the current
 * ProductVariant.price.
 *
 * regularPrice =
 *
 *   Σ (variant.price × quantity)
 *
 * Client never controls regularPrice.
 * ============================================================
 */

type CalculateRegularPriceOptions = {
  requireActive?: boolean;
};

const calculateRegularPrice = async (
  items: BundleItemInput,
  options: CalculateRegularPriceOptions = {},
): Promise<number> => {
  const {
    requireActive = true,
  } = options;

  const variantIds = [
    ...new Set(
      items.map((item) =>
        item.productVariantId.toString(),
      ),
    ),
  ];

  const validVariantIds =
    variantIds.filter((id) =>
      Types.ObjectId.isValid(id),
    );

  if (
    validVariantIds.length !==
    variantIds.length
  ) {
    throw new Error(VARIANT_NOT_FOUND);
  }

  const variants =
    await ProductVariant.find({
      _id: {
        $in: validVariantIds.map(
          (id) =>
            new Types.ObjectId(id),
        ),
      },

      ...(requireActive
        ? { isActive: true }
        : {}),
    }).select(
      '_id price product isActive',
    );

  if (
    variants.length !==
    validVariantIds.length
  ) {
    throw new Error(VARIANT_NOT_FOUND);
  }

  const variantMap = new Map(
    variants.map((variant) => [
      variant._id.toString(),
      variant,
    ]),
  );

  let regularPrice = 0;

  for (const item of items) {
    const variant =
      variantMap.get(
        item.productVariantId.toString(),
      );

    if (!variant) {
      throw new Error(
        VARIANT_NOT_FOUND,
      );
    }

    regularPrice +=
      variant.price * item.quantity;
  }

  return regularPrice;
};

/*
 * ============================================================
 * VALIDATE SELLING PRICE
 * ============================================================
 */

const validateSellingPrice = (
  sellingPrice: number,
  regularPrice: number,
) => {
  if (sellingPrice > regularPrice) {
    throw new Error(INVALID_SELLING_PRICE);
  }
};

/*
 * ============================================================
 * CREATE BUNDLE
 * ============================================================
 */

export const createBundle = async (
  data: CreateBundleInput,
) => {
  /*
   * Calculate regular price from variants.
   */

  const regularPrice = await calculateRegularPrice(
    data.items,
  );

  /*
   * Selling price cannot exceed regular price.
   */

  validateSellingPrice(
    data.sellingPrice,
    regularPrice,
  );

  const bundle = new Bundle({
    name: data.name,

    slug: data.slug,

    sku: data.sku,

    description: data.description,

    images: data.images?.map((image) => ({
      mediaId: new Types.ObjectId(image.mediaId),
      url: image.url,
      publicId: image.publicId,
      alt: image.alt,
      isPrimary: image.isPrimary ?? false,
      sortOrder: image.sortOrder ?? 0,
    })),

    items: data.items.map((item) => ({
      productVariant: new Types.ObjectId(
        item.productVariantId,
      ),

      quantity: item.quantity,
    })),

    /*
     * Server calculated.
     */

    regularPrice,

    sellingPrice: data.sellingPrice,

    status: data.status ?? 'draft',

    startAt: data.startAt
      ? new Date(data.startAt)
      : undefined,

    endAt: data.endAt
      ? new Date(data.endAt)
      : undefined,
  });

  await bundle.save();

  return bundle;
};

const validateCustomerBundle = (bundle: {
  status: string;
  startAt?: Date | null;
  endAt?: Date | null;
}) => {
  const now = new Date();

  if (bundle.status !== 'active') {
    throw new Error(BUNDLE_NOT_FOUND);
  }

  if (bundle.startAt && bundle.startAt > now) {
    throw new Error(BUNDLE_NOT_FOUND);
  }

  if (bundle.endAt && bundle.endAt < now) {
    throw new Error(BUNDLE_NOT_FOUND);
  }
};

/*
 * ============================================================
 * GET BUNDLE BY ID
 * ============================================================
 *
 * Admin/internal-facing bundle lookup.
 *
 * Appearance is intentionally NOT included here.
 * Customer endpoints handle storefront appearance.
 * ============================================================
 */

export const getBundleById = async (
  bundleId: string,
) => {
  validateObjectId(bundleId, 'bundle ID');

  const bundle = await Bundle.findById(bundleId).populate({
    path: 'items.productVariant',

    select:
      'product sku price discountPrice stockQuantity lowStockThreshold unitName weight attributes isActive',

    populate: {
      path: 'product',

      select: 'name slug images status',
    },
  });

  if (!bundle) {
    throw new Error(BUNDLE_NOT_FOUND);
  }

  return bundle;
};

/*
 * ============================================================
 * GET CUSTOMER BUNDLE BY ID
 * ============================================================
 *
 * Returns only a currently customer-visible bundle.
 *
 * Includes active storefront appearance override.
 * ============================================================
 */

export const getCustomerBundleById = async (
  bundleId: string,
) => {
  validateObjectId(bundleId, 'bundle ID');

  const bundle = await Bundle.findById(bundleId).populate({
    path: 'items.productVariant',

    select:
      'product sku price discountPrice stockQuantity lowStockThreshold unitName weight attributes isActive',

    populate: {
      path: 'product',

      select: 'name slug images status',
    },
  });

  if (!bundle) {
    throw new Error(BUNDLE_NOT_FOUND);
  }

  validateCustomerBundle(bundle);

  /*
   * A bundle with an inactive/missing component variant
   * remains active in the database but is not purchasable.
   */

  for (const item of bundle.items) {
    const variant =
      item.productVariant as unknown as
        BundleVariantForAvailability | null;

    if (!variant || !variant.isActive) {
      throw new Error(BUNDLE_NOT_FOUND);
    }

    const availableQuantity = Math.floor(
      variant.stockQuantity / item.quantity,
    );

    if (availableQuantity <= 0) {
      throw new Error(BUNDLE_NOT_FOUND);
    }
  }

  /*
   * ----------------------------------------------------------
   * LOAD ACTIVE BUNDLE APPEARANCE
   * ----------------------------------------------------------
   */

  const appearance = await getActiveAppearance(
    'bundle',
    bundle._id,
  );

  /*
   * ----------------------------------------------------------
   * RETURN CUSTOMER BUNDLE + APPEARANCE
   * ----------------------------------------------------------
   */

  return {
    ...bundle.toObject(),
    appearance: appearance ?? null,
  };
};

/*
 * ============================================================
 * GET BUNDLE BY SLUG
 * ============================================================
 *
 * Admin/internal-facing bundle lookup.
 *
 * Appearance is intentionally NOT included here.
 * ============================================================
 */

export const getBundleBySlug = async (
  slug: string,
) => {
  const normalizedSlug = slug.trim().toLowerCase();

  const bundle = await Bundle.findOne({
    slug: normalizedSlug,
  }).populate({
    path: 'items.productVariant',

    select:
      'product sku price discountPrice stockQuantity unitName weight attributes isActive',

    populate: {
      path: 'product',

      select: 'name slug images status',
    },
  });

  if (!bundle) {
    throw new Error(BUNDLE_NOT_FOUND);
  }

  return bundle;
};

/*
 * ============================================================
 * GET CUSTOMER BUNDLE BY SLUG
 * ============================================================
 *
 * Returns only a currently customer-visible bundle.
 *
 * Includes active storefront appearance override.
 * ============================================================
 */

export const getCustomerBundleBySlug = async (
  slug: string,
) => {
  const normalizedSlug = slug.trim().toLowerCase();

  const bundle = await Bundle.findOne({
    slug: normalizedSlug,
  }).populate({
    path: 'items.productVariant',

    select:
      'product sku price discountPrice stockQuantity lowStockThreshold unitName weight attributes isActive',

    populate: {
      path: 'product',

      select: 'name slug images status',
    },
  });

  if (!bundle) {
    throw new Error(BUNDLE_NOT_FOUND);
  }

  validateCustomerBundle(bundle);

  /*
   * Component variants must currently be purchasable.
   */

  for (const item of bundle.items) {
    const variant =
      item.productVariant as unknown as
        BundleVariantForAvailability | null;

    if (!variant || !variant.isActive) {
      throw new Error(BUNDLE_NOT_FOUND);
    }

    const availableQuantity = Math.floor(
      variant.stockQuantity / item.quantity,
    );

    if (availableQuantity <= 0) {
      throw new Error(BUNDLE_NOT_FOUND);
    }
  }

  /*
   * ----------------------------------------------------------
   * LOAD ACTIVE BUNDLE APPEARANCE
   * ----------------------------------------------------------
   */

  const appearance = await getActiveAppearance(
    'bundle',
    bundle._id,
  );

  /*
   * ----------------------------------------------------------
   * RETURN CUSTOMER BUNDLE + APPEARANCE
   * ----------------------------------------------------------
   */

  return {
    ...bundle.toObject(),
    appearance: appearance ?? null,
  };
};

/*
 * ============================================================
 * GET ALL BUNDLES
 * ============================================================
 */

export const getAllBundles = async (params?: {
  page?: number;
  limit?: number;
  status?: 'active' | 'inactive' | 'draft';
  search?: string;
}) => {
  const page = Math.max(
    params?.page ?? 1,
    1,
  );

  const limit = Math.min(
    Math.max(params?.limit ?? 20, 1),
    100,
  );

  const filter: Record<string, unknown> = {};

  /*
   * Status filter.
   */

  if (params?.status) {
    filter.status = params.status;
  }

  /*
   * Search by name or SKU.
   */

  if (params?.search?.trim()) {
    const search = params.search.trim();

    filter.$or = [
      {
        name: {
          $regex: search,
          $options: 'i',
        },
      },

      {
        sku: {
          $regex: search,
          $options: 'i',
        },
      },
    ];
  }

  const skip = (page - 1) * limit;

  const [bundles, total] = await Promise.all([
    Bundle.find(filter)
      .sort({
        createdAt: -1,
      })
      .skip(skip)
      .limit(limit),

    Bundle.countDocuments(filter),
  ]);

  return {
    bundles,

    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(
        total / limit,
      ),
    },
  };
};

/*
 * ============================================================
 * GET CUSTOMER BUNDLES
 * ============================================================
 *
 * Customer-facing bundle listing.
 *
 * A bundle is customer-visible only when:
 *
 * 1. status === active
 * 2. startAt is not set OR startAt <= now
 * 3. endAt is not set OR endAt >= now
 * 4. all component variants are active
 * 5. bundle has available stock
 *
 * Bundle status is NOT changed based on component
 * variant availability.
 *
 * Appearance:
 * - Loaded in one bulk query
 * - No N+1 query
 * ============================================================
 */

export const getCustomerBundles = async (params?: {
  page?: number;
  limit?: number;
  search?: string;
}) => {
  const page = Math.max(
    params?.page ?? 1,
    1,
  );

  const limit = Math.min(
    Math.max(params?.limit ?? 20, 1),
    100,
  );

  const now = new Date();

  const filter: Record<string, unknown> = {
    status: 'active',

    $and: [
      {
        $or: [
          {
            startAt: {
              $exists: false,
            },
          },
          {
            startAt: null,
          },
          {
            startAt: {
              $lte: now,
            },
          },
        ],
      },

      {
        $or: [
          {
            endAt: {
              $exists: false,
            },
          },
          {
            endAt: null,
          },
          {
            endAt: {
              $gte: now,
            },
          },
        ],
      },
    ],
  };

  /*
   * Search by bundle name or SKU.
   */

  if (params?.search?.trim()) {
    const search = params.search.trim();

    filter.$or = [
      {
        name: {
          $regex: search,
          $options: 'i',
        },
      },

      {
        sku: {
          $regex: search,
          $options: 'i',
        },
      },
    ];
  }

  const skip = (page - 1) * limit;

  const bundles = await Bundle.find(filter)
    .sort({
      createdAt: -1,
    })
    .skip(skip)
    .limit(limit)
    .populate({
      path: 'items.productVariant',

      select:
        'product sku price discountPrice stockQuantity lowStockThreshold unitName weight attributes isActive',

      populate: {
        path: 'product',

        select: 'name slug images status',
      },
    });

  /*
   * ----------------------------------------------------------
   * REMOVE BUNDLES THAT ARE CURRENTLY UNAVAILABLE
   * ----------------------------------------------------------
   *
   * Bundle stock is derived from component variants.
   *
   * We intentionally do not change Bundle.status.
   */

  const availableBundles = bundles.filter(
    (bundle) => {
      for (const item of bundle.items) {
        const variant =
          item.productVariant as unknown as
            BundleVariantForAvailability | null;

        if (!variant || !variant.isActive) {
          return false;
        }

        const availableQuantity = Math.floor(
          variant.stockQuantity / item.quantity,
        );

        if (availableQuantity <= 0) {
          return false;
        }
      }

      return true;
    },
  );

  /*
   * ----------------------------------------------------------
   * LOAD ACTIVE BUNDLE APPEARANCE OVERRIDES
   * ----------------------------------------------------------
   *
   * Important:
   *
   * Only available/customer-visible bundles are included.
   * One bulk query handles all appearance overrides.
   * ----------------------------------------------------------
   */

  const appearanceMap =
    await getActiveAppearanceMap(
      'bundle',
      availableBundles.map(
        (bundle) => bundle._id,
      ),
    );

  /*
   * ----------------------------------------------------------
   * ATTACH APPEARANCE
   * ----------------------------------------------------------
   */

  const bundlesWithAppearance =
    availableBundles.map(
      (bundle) => ({
        ...bundle.toObject(),

        appearance:
          appearanceMap.get(
            bundle._id.toString(),
          ) ?? null,
      }),
    );

  return {
    bundles: bundlesWithAppearance,

    pagination: {
      page,
      limit,
      total: bundlesWithAppearance.length,
      totalPages: Math.ceil(
        bundlesWithAppearance.length / limit,
      ),
    },
  };
};

/*
 * ============================================================
 * UPDATE BUNDLE
 * ============================================================
 *
 * We use:
 *
 *   findById()
 *      ↓
 *   modify
 *      ↓
 *   save()
 *
 * instead of findByIdAndUpdate().
 *
 * Mongoose validation therefore runs correctly.
 * ============================================================
 */

export const updateBundle = async (
  bundleId: string,
  data: UpdateBundleInput,
) => {
  validateObjectId(bundleId, 'bundle ID');

  const bundle = await Bundle.findById(
    bundleId,
  );

  if (!bundle) {
    throw new Error(BUNDLE_NOT_FOUND);
  }

  /*
   * ----------------------------------------------------------
   * BASIC FIELDS
   * ----------------------------------------------------------
   */

  if (data.name !== undefined) {
    bundle.name = data.name;
  }

  if (data.slug !== undefined) {
    bundle.slug = data.slug;
  }

  if (data.sku !== undefined) {
    bundle.sku = data.sku;
  }

  if (data.description !== undefined) {
    bundle.description = data.description;
  }

  /*
   * ----------------------------------------------------------
   * IMAGES
   * ----------------------------------------------------------
   *
   * Use document.set() instead of direct assignment.
   *
   * This avoids the DocumentArray typing issue.
   */

  if (data.images !== undefined) {
    bundle.set(
      'images',
      data.images.map((image) => ({
        mediaId: new Types.ObjectId(
          image.mediaId,
        ),

        url: image.url,

        publicId: image.publicId,

        alt: image.alt,

        isPrimary:
          image.isPrimary ?? false,

        sortOrder:
          image.sortOrder ?? 0,
      })),
    );
  }

  /*
   * ----------------------------------------------------------
   * ITEMS
   * ----------------------------------------------------------
   *
   * If bundle components change:
   *
   * 1. Validate variants exist.
   * 2. Allow inactive variants during admin update.
   * 3. Recalculate regularPrice.
   * 4. Replace bundle items.
   *
   * NOTE:
   * Stock quantity does NOT affect regularPrice.
   * An inactive/zero-stock component can make the bundle
   * unavailable on the customer side, but the admin must
   * still be able to edit/remove that component.
   */

  if (data.items !== undefined) {
    const regularPrice =
      await calculateRegularPrice(
        data.items,
        {
          requireActive: false,
        },
      );

    bundle.set(
      'items',
      data.items.map((item) => ({
        productVariant:
          new Types.ObjectId(
            item.productVariantId,
          ),

        quantity: item.quantity,
      })),
    );

    bundle.regularPrice =
      regularPrice;
  }

  /*
   * ----------------------------------------------------------
   * SELLING PRICE
   * ----------------------------------------------------------
   */

  if (data.sellingPrice !== undefined) {
    bundle.sellingPrice =
      data.sellingPrice;
  }

  /*
   * ----------------------------------------------------------
   * PRICE VALIDATION
   * ----------------------------------------------------------
   *
   * Must happen AFTER items and sellingPrice
   * have been updated.
   */

  validateSellingPrice(
    bundle.sellingPrice,
    bundle.regularPrice,
  );

  /*
   * ----------------------------------------------------------
   * SCHEDULE
   * ----------------------------------------------------------
   */

  if (data.startAt !== undefined) {
    bundle.startAt = data.startAt
      ? new Date(data.startAt)
      : undefined;
  }

  if (data.endAt !== undefined) {
    bundle.endAt = data.endAt
      ? new Date(data.endAt)
      : undefined;
  }

  /*
   * ----------------------------------------------------------
   * SAVE
   * ----------------------------------------------------------
   */

  await bundle.save();

  return bundle;
};

/*
 * ============================================================
 * PUBLISH BUNDLE
 * ============================================================
 */

export const publishBundle = async (
  bundleId: string,
) => {
  validateObjectId(
    bundleId,
    'bundle ID',
  );

  const bundle = await Bundle.findById(
    bundleId,
  );

  if (!bundle) {
    throw new Error(BUNDLE_NOT_FOUND);
  }

  if (bundle.status !== 'draft') {
    throw new Error(
      'Only draft bundles can be published',
    );
  }

  /*
   * Recalculate regular price from current variants.
   *
   * This also verifies that every component variant
   * currently exists and is active.
   */

  const items = bundle.items.map(
    (item) => ({
      productVariantId:
        item.productVariant.toString(),

      quantity: item.quantity,
    }),
  );

  const regularPrice =
    await calculateRegularPrice(items);

  validateSellingPrice(
    bundle.sellingPrice,
    regularPrice,
  );

  bundle.regularPrice =
    regularPrice;

  bundle.status = 'active';

  await bundle.save();

  return bundle;
};

/*
 * ============================================================
 * DEACTIVATE BUNDLE
 * ============================================================
 */

export const deactivateBundle = async (
  bundleId: string,
) => {
  validateObjectId(
    bundleId,
    'bundle ID',
  );

  const bundle = await Bundle.findById(
    bundleId,
  );

  if (!bundle) {
    throw new Error(BUNDLE_NOT_FOUND);
  }

  if (bundle.status !== 'active') {
    throw new Error(
      'Only active bundles can be deactivated',
    );
  }

  bundle.status = 'inactive';

  await bundle.save();

  return bundle;
};

/*
 * ============================================================
 * REACTIVATE BUNDLE
 * ============================================================
 */

export const reactivateBundle = async (
  bundleId: string,
) => {
  validateObjectId(
    bundleId,
    'bundle ID',
  );

  const bundle = await Bundle.findById(
    bundleId,
  );

  if (!bundle) {
    throw new Error(BUNDLE_NOT_FOUND);
  }

  if (bundle.status !== 'inactive') {
    throw new Error(
      'Only inactive bundles can be reactivated',
    );
  }

  /*
   * Revalidate all component variants.
   *
   * A bundle cannot become active if one of its
   * component variants no longer exists or is inactive.
   */

  const items = bundle.items.map(
    (item) => ({
      productVariantId:
        item.productVariant.toString(),

      quantity: item.quantity,
    }),
  );

  const regularPrice =
    await calculateRegularPrice(items);

  validateSellingPrice(
    bundle.sellingPrice,
    regularPrice,
  );

  bundle.regularPrice =
    regularPrice;

  bundle.status = 'active';

  await bundle.save();

  return bundle;
};

/*
 * ============================================================
 * DELETE BUNDLE
 * ============================================================
 */

export const deleteBundle = async (
  bundleId: string,
) => {
  validateObjectId(
    bundleId,
    'bundle ID',
  );

  const bundle = await Bundle.findById(
    bundleId,
  );

  if (!bundle) {
    throw new Error(BUNDLE_NOT_FOUND);
  }

  if (bundle.status !== 'draft') {
    throw new Error(
      'Only draft bundles can be deleted',
    );
  }

  await bundle.deleteOne();

  return bundle;
};

/*
 * ============================================================
 * GET BUNDLE AVAILABILITY
 * ============================================================
 *
 * Bundle does NOT have its own stock.
 *
 * Available bundle quantity =
 *
 *   minimum(
 *     floor(stock / requiredQuantity)
 *   )
 *
 * across all component variants.
 * ============================================================
 */

export const getBundleAvailability = async (
  bundleId: string,
) => {
  validateObjectId(
    bundleId,
    'bundle ID',
  );

  const bundle = await Bundle.findById(
    bundleId,
  ).populate({
    path: 'items.productVariant',

    select:
      'stockQuantity isActive sku',
  });

  if (!bundle) {
    throw new Error(BUNDLE_NOT_FOUND);
  }

  let availableQuantity =
    Number.MAX_SAFE_INTEGER;

  let limitingVariant: {
    variantId: string;
    sku: string;
    stockQuantity: number;
    requiredQuantity: number;
  } | null = null;

  for (const item of bundle.items) {
    const variant =
      item.productVariant as unknown as
        BundleVariantForAvailability | null;

    /*
     * Missing/inactive variant:
     * bundle unavailable.
     */

    if (!variant || !variant.isActive) {
      availableQuantity = 0;

      limitingVariant = {
        variantId:
          variant?._id?.toString() ?? '',

        sku: variant?.sku ?? '',

        stockQuantity: 0,

        requiredQuantity:
          item.quantity,
      };

      break;
    }

    const itemAvailableQuantity =
      Math.floor(
        variant.stockQuantity /
          item.quantity,
      );

    if (
      itemAvailableQuantity <
      availableQuantity
    ) {
      availableQuantity =
        itemAvailableQuantity;

      limitingVariant = {
        variantId:
          variant._id.toString(),

        sku: variant.sku,

        stockQuantity:
          variant.stockQuantity,

        requiredQuantity:
          item.quantity,
      };
    }
  }

  /*
   * Defensive fallback.
   */

  if (
    availableQuantity ===
    Number.MAX_SAFE_INTEGER
  ) {
    availableQuantity = 0;
  }

  return {
    bundleId: bundle._id,

    availableQuantity,

    isAvailable:
      availableQuantity > 0,

    limitingVariant,
  };
};