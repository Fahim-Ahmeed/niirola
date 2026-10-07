import { Types } from 'mongoose';

import StorefrontAppearanceOverride from '../models/StorefrontAppearanceOverride.model';

import { Product } from '../models/product.model';
import { Banner } from '../models/banner.model';
import { Bundle } from '../models/bundle.model';
import { Category } from '../models/category.model';
import { Brand } from '../models/brand.model';

import type {
  AppearanceOverrideCreateInput,
  AppearanceOverrideUpdateInput,
  AppearanceOverrideTargetType,
} from '../validators/storefront-appearance-override.validator';

/*
 * ============================================================
 * TARGET VALIDATION
 * ============================================================
 */

const isValidObjectId = (id: string) => {
  return Types.ObjectId.isValid(id);
};

/*
 * ============================================================
 * CHECK TARGET ENTITY
 * ============================================================
 *
 * IMPORTANT:
 * We intentionally do NOT create:
 *
 * const Model = Product | Banner | Bundle | Category | Brand;
 *
 * because Mongoose model overloads do not work correctly with
 * a union of different Model types.
 *
 * Instead, each target type gets its own query.
 * ============================================================
 */

const ensureTargetExists = async (
  targetType: AppearanceOverrideTargetType,
  targetId: string,
) => {
  if (!isValidObjectId(targetId)) {
    throw new Error('INVALID_TARGET_ID');
  }

  switch (targetType) {
    case 'product': {
      const product = await Product.findById(targetId)
        .select('_id')
        .lean();

      if (!product) {
        throw new Error('PRODUCT_NOT_FOUND');
      }

      return product;
    }

    case 'banner': {
      const banner = await Banner.findById(targetId)
        .select('_id')
        .lean();

      if (!banner) {
        throw new Error('BANNER_NOT_FOUND');
      }

      return banner;
    }

    case 'bundle': {
      const bundle = await Bundle.findById(targetId)
        .select('_id')
        .lean();

      if (!bundle) {
        throw new Error('BUNDLE_NOT_FOUND');
      }

      return bundle;
    }

    case 'category': {
      const category = await Category.findById(targetId)
        .select('_id')
        .lean();

      if (!category) {
        throw new Error('CATEGORY_NOT_FOUND');
      }

      return category;
    }

    case 'brand': {
      const brand = await Brand.findById(targetId)
        .select('_id')
        .lean();

      if (!brand) {
        throw new Error('BRAND_NOT_FOUND');
      }

      return brand;
    }

    default: {
      throw new Error('INVALID_TARGET_TYPE');
    }
  }
};

/*
 * ============================================================
 * TARGET STYLE VALIDATION
 * ============================================================
 *
 * Only the style branch belonging to targetType is allowed.
 *
 * product  -> styles.product
 * banner   -> styles.banner
 * bundle   -> styles.bundle
 * category -> styles.category
 * brand    -> styles.brand
 * ============================================================
 */

const validateStylesForTarget = (
  targetType: AppearanceOverrideTargetType,
  styles: AppearanceOverrideCreateInput['styles'],
) => {
  if (!styles) {
    throw new Error('STYLES_REQUIRED');
  }

  switch (targetType) {
    case 'product': {
      if (!styles.product) {
        throw new Error('PRODUCT_STYLES_REQUIRED');
      }

      if (
        styles.banner ||
        styles.bundle ||
        styles.category ||
        styles.brand
      ) {
        throw new Error('INVALID_PRODUCT_STYLE_BRANCH');
      }

      break;
    }

    case 'banner': {
      if (!styles.banner) {
        throw new Error('BANNER_STYLES_REQUIRED');
      }

      if (
        styles.product ||
        styles.bundle ||
        styles.category ||
        styles.brand
      ) {
        throw new Error('INVALID_BANNER_STYLE_BRANCH');
      }

      break;
    }

    case 'bundle': {
      if (!styles.bundle) {
        throw new Error('BUNDLE_STYLES_REQUIRED');
      }

      if (
        styles.product ||
        styles.banner ||
        styles.category ||
        styles.brand
      ) {
        throw new Error('INVALID_BUNDLE_STYLE_BRANCH');
      }

      break;
    }

    case 'category': {
      if (!styles.category) {
        throw new Error('CATEGORY_STYLES_REQUIRED');
      }

      if (
        styles.product ||
        styles.banner ||
        styles.bundle ||
        styles.brand
      ) {
        throw new Error('INVALID_CATEGORY_STYLE_BRANCH');
      }

      break;
    }

    case 'brand': {
      if (!styles.brand) {
        throw new Error('BRAND_STYLES_REQUIRED');
      }

      if (
        styles.product ||
        styles.banner ||
        styles.bundle ||
        styles.category
      ) {
        throw new Error('INVALID_BRAND_STYLE_BRANCH');
      }

      break;
    }

    default:
      throw new Error('INVALID_TARGET_TYPE');
  }
};

/*
 * ============================================================
 * CREATE / UPSERT
 * ============================================================
 */

export const createAppearanceOverride = async (
  data: AppearanceOverrideCreateInput,
) => {
  const {
    targetType,
    targetId,
    styles,
    isActive,
  } = data;

  /*
   * Validate target.
   */
  await ensureTargetExists(
    targetType,
    targetId,
  );

  /*
   * Validate style branch.
   */
  validateStylesForTarget(
    targetType,
    styles,
  );

  /*
   * One override per target.
   *
   * If one already exists, update it.
   */

  const override =
    await StorefrontAppearanceOverride.findOneAndUpdate(
      {
        targetType,
        targetId: new Types.ObjectId(targetId),
      },
      {
        $set: {
          styles,
          ...(isActive !== undefined
            ? { isActive }
            : {}),
        },
        $setOnInsert: {
          targetType,
          targetId: new Types.ObjectId(targetId),
        },
      },
      {
        returnDocument: 'after',
        upsert: true,
        runValidators: true,
      },
    );

  return override;
};

/*
 * ============================================================
 * UPSERT ALIAS
 * ============================================================
 *
 * createAppearanceOverride already performs an upsert.
 * Keep this alias for controller compatibility.
 * ============================================================
 */

export const upsertAppearanceOverride =
  createAppearanceOverride;

/*
 * ============================================================
 * GET ONE
 * ============================================================
 */

export const getAppearanceOverride = async (
  targetType: AppearanceOverrideTargetType,
  targetId: string,
) => {
  if (!isValidObjectId(targetId)) {
    throw new Error('INVALID_TARGET_ID');
  }

  const override =
    await StorefrontAppearanceOverride.findOne({
      targetType,
      targetId: new Types.ObjectId(targetId),
    }).lean();

  if (!override) {
    return null;
  }

  return override;
};

/*
 * ============================================================
 * UPDATE
 * ============================================================
 */

export const updateAppearanceOverride = async (
  targetType: AppearanceOverrideTargetType,
  targetId: string,
  data: AppearanceOverrideUpdateInput,
) => {
  if (!isValidObjectId(targetId)) {
    throw new Error('INVALID_TARGET_ID');
  }

  /*
   * Ensure target still exists.
   */
  await ensureTargetExists(
    targetType,
    targetId,
  );

  /*
   * Update only the supplied fields.
   */
  const updateData: Record<string, unknown> = {};

  if (data.styles !== undefined) {
    /*
     * For PATCH we still need to make sure that only the
     * correct style branch is being supplied.
     */
    validateStylesForTarget(
      targetType,
      data.styles,
    );

    updateData.styles = data.styles;
  }

  if (data.isActive !== undefined) {
    updateData.isActive = data.isActive;
  }

  if (Object.keys(updateData).length === 0) {
    throw new Error('NO_UPDATE_DATA');
  }

  const override =
    await StorefrontAppearanceOverride.findOneAndUpdate(
      {
        targetType,
        targetId: new Types.ObjectId(targetId),
      },
      {
        $set: updateData,
      },
      {
         returnDocument: 'after',
        runValidators: true,
      },
    ).lean();

  if (!override) {
    throw new Error(
      'APPEARANCE_OVERRIDE_NOT_FOUND',
    );
  }

  return override;
};

/*
 * ============================================================
 * DELETE / RESET
 * ============================================================
 *
 * Deleting an override means:
 *
 * Specific styling
 *      ↓
 * Component default
 *
 * ============================================================
 */

export const deleteAppearanceOverride = async (
  targetType: AppearanceOverrideTargetType,
  targetId: string,
) => {
  if (!isValidObjectId(targetId)) {
    throw new Error('INVALID_TARGET_ID');
  }

  const deleted =
    await StorefrontAppearanceOverride.findOneAndDelete({
      targetType,
      targetId: new Types.ObjectId(targetId),
    }).lean();

  if (!deleted) {
    throw new Error(
      'APPEARANCE_OVERRIDE_NOT_FOUND',
    );
  }

  return deleted;
};

/*
 * ============================================================
 * LIST
 * ============================================================
 */

export interface ListAppearanceOverridesQuery {
  targetType?: AppearanceOverrideTargetType;
  isActive?: boolean;
  page: number;
  limit: number;
}

/*
 * IMPORTANT:
 * Pagination is performed at the override level.
 * Entity search is handled separately because Product,
 * Banner, Bundle, Category and Brand have different
 * search fields.
 */

export const listAppearanceOverrides = async (
  query: ListAppearanceOverridesQuery,
) => {
  const {
    targetType,
    isActive,
    page,
    limit,
  } = query;

  const filter: Record<string, unknown> = {};

  if (targetType) {
    filter.targetType = targetType;
  }

  if (isActive !== undefined) {
    filter.isActive = isActive;
  }

  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    StorefrontAppearanceOverride.find(filter)
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    StorefrontAppearanceOverride.countDocuments(
      filter,
    ),
  ]);

  const totalPages =
    total === 0
      ? 0
      : Math.ceil(total / limit);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
};

/*
 * ============================================================
 * SEARCH ENTITIES
 * ============================================================
 *
 * This endpoint is for the Admin UI.
 *
 * Example:
 *
 * ?targetType=product&search=lipstick
 *
 * Product:
 *   name / slug
 *
 * Banner:
 *   title / slug
 *
 * Bundle:
 *   name / slug / sku
 *
 * Category:
 *   name / slug
 *
 * Brand:
 *   name / slug
 * ============================================================
 */

export interface SearchAppearanceTargetQuery {
  targetType: AppearanceOverrideTargetType;
  search?: string;
  limit: number;
}

export const searchAppearanceTargets = async (
  query: SearchAppearanceTargetQuery,
) => {
  const {
    targetType,
    search,
    limit,
  } = query;

  const searchText =
    search?.trim() ?? '';

  /*
   * No search text:
   * return recent entities.
   */

  switch (targetType) {
    case 'product': {
      const filter: Record<string, unknown> = {};

      if (searchText) {
        const regex = new RegExp(
          escapeRegExp(searchText),
          'i',
        );

        filter.$or = [
          { name: regex },
          { slug: regex },
        ];
      }

      const items = await Product.find(filter)
        .select(
          '_id name slug status images',
        )
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();

      return items;
    }

    case 'banner': {
      const filter: Record<string, unknown> = {};

      if (searchText) {
        const regex = new RegExp(
          escapeRegExp(searchText),
          'i',
        );

        filter.$or = [
          { title: regex },
          { slug: regex },
        ];
      }

      const items = await Banner.find(filter)
        .select(
          '_id title slug placement isActive desktopImage',
        )
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();

      return items;
    }

    case 'bundle': {
      const filter: Record<string, unknown> = {};

      if (searchText) {
        const regex = new RegExp(
          escapeRegExp(searchText),
          'i',
        );

        filter.$or = [
          { name: regex },
          { slug: regex },
          { sku: regex },
        ];
      }

      const items = await Bundle.find(filter)
        .select(
          '_id name slug sku status images sellingPrice regularPrice',
        )
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();

      return items;
    }

    case 'category': {
      const filter: Record<string, unknown> = {};

      if (searchText) {
        const regex = new RegExp(
          escapeRegExp(searchText),
          'i',
        );

        filter.$or = [
          { name: regex },
          { slug: regex },
        ];
      }

      const items = await Category.find(filter)
        .select(
          '_id name slug description image isActive',
        )
        .sort({ name: 1 })
        .limit(limit)
        .lean();

      return items;
    }

    case 'brand': {
      const filter: Record<string, unknown> = {};

      if (searchText) {
        const regex = new RegExp(
          escapeRegExp(searchText),
          'i',
        );

        filter.$or = [
          { name: regex },
          { slug: regex },
        ];
      }

      const items = await Brand.find(filter)
        .select(
          '_id name slug description logo isActive',
        )
        .sort({ name: 1 })
        .limit(limit)
        .lean();

      return items;
    }

    default:
      throw new Error('INVALID_TARGET_TYPE');
  }
};

/*
 * ============================================================
 * REGEX ESCAPE
 * ============================================================
 */

const escapeRegExp = (value: string) => {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    '\\$&',
  );
};