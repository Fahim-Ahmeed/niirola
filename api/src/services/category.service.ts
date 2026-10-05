import { Types } from 'mongoose';

import { Category, Product } from '../models';
import { Media } from '../models/media.model';
import { getSystemMediaFolderBySlug } from './media-folder.service';
import {
  getActiveAppearance,
  getActiveAppearanceMap,
} from './storefront-appearance.service';
import {
  CreateCategoryInput,
  ReorderCategoryInput,
  UpdateCategoryInput,
} from '../validators/category.validators';

type CategoryImageInput =
  | CreateCategoryInput['image']
  | UpdateCategoryInput['image'];

type CategoryStatus = 'all' | 'active' | 'inactive';

interface GetAdminCategoriesParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: CategoryStatus;
}

/*
 * ============================================================
 * CATEGORY IMAGE
 * ============================================================
 */

const resolveCategoryImage = async (
  image: CategoryImageInput | null,
) => {
  /*
   * undefined
   * -> Keep existing image
   */
  if (image === undefined) {
    return undefined;
  }

  /*
   * null
   * -> Remove existing image
   */
  if (image === null) {
    return null;
  }

  /*
   * Validate ObjectId
   */
  if (!Types.ObjectId.isValid(image.mediaId)) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_CATEGORY');
  }

  /*
   * Resolve the protected system media folder.
   *
   * Category media must always belong to:
   * MediaFolder.slug = "categories"
   */
  const categoryMediaFolder =
    await getSystemMediaFolderBySlug('categories');

  /*
   * Media must belong to category folder
   * and must be an image.
   */
  const media = await Media.findOne({
    _id: image.mediaId,
    folder: categoryMediaFolder._id,
    resourceType: 'image',
  })
    .select(
      '_id publicId secureUrl resourceType format width height bytes folder altText',
    )
    .lean();

  if (!media) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_CATEGORY');
  }

  return {
    mediaId: media._id,
    url: media.secureUrl,
    publicId: media.publicId,
    alt: image.alt ?? media.altText,
  };
};

/*
 * ============================================================
 * GET NEXT CATEGORY SORT ORDER
 * ============================================================
 *
 * New categories are appended to the end of the current
 * merchandising order.
 *
 * Existing category order is preserved.
 * ============================================================
 */

const getNextCategorySortOrder = async () => {
  const lastCategory = await Category.findOne()
    .sort({
      sortOrder: -1,
      _id: -1,
    })
    .select('sortOrder')
    .lean();

  return (lastCategory?.sortOrder ?? 0) + 1;
};

/*
 * ============================================================
 * CREATE CATEGORY
 * ============================================================
 */

export const createCategory = async (
  data: CreateCategoryInput,
) => {
  const existingCategory = await Category.findOne({
    $or: [{ name: data.name }, { slug: data.slug }],
  });

  /*
   * ------------------------------------------------------------
   * EXISTING CATEGORY
   * ------------------------------------------------------------
   */

  if (existingCategory) {
    /*
     * Active category already exists.
     */
    if (existingCategory.isActive) {
      if (existingCategory.name === data.name) {
        throw new Error('CATEGORY_NAME_ALREADY_EXISTS');
      }

      throw new Error('CATEGORY_SLUG_ALREADY_EXISTS');
    }

    /*
     * ----------------------------------------------------------
     * Existing category is inactive.
     *
     * Reactivate instead of creating duplicate data.
     *
     * IMPORTANT:
     * Existing sortOrder is intentionally preserved.
     * ----------------------------------------------------------
     */

    const resolvedImage = await resolveCategoryImage(
      data.image,
    );

    existingCategory.name = data.name;
    existingCategory.slug = data.slug;
    existingCategory.description = data.description;
    existingCategory.isActive = true;

    /*
     * Only update image when explicitly provided.
     */
    if (resolvedImage !== undefined) {
      existingCategory.set('image', resolvedImage);
    }

    return existingCategory.save();
  }

  /*
   * ------------------------------------------------------------
   * CREATE NEW CATEGORY
   * ------------------------------------------------------------
   */

  const resolvedImage = await resolveCategoryImage(
    data.image,
  );

  const nextSortOrder = await getNextCategorySortOrder();

  const category = await Category.create({
    name: data.name,
    slug: data.slug,
    description: data.description,
    image: resolvedImage ?? null,
    isActive: data.isActive,
    sortOrder: nextSortOrder,
  });

  return category;
};

/*
 * ============================================================
 * GET PUBLIC CATEGORIES
 * ============================================================
 *
 * Only active categories are visible to customers.
 *
 * Default storefront ordering:
 *
 * 1. sortOrder ASC
 * 2. name ASC
 * 3. _id ASC
 *
 * Appearance overrides are loaded in bulk to avoid
 * N+1 database queries.
 * ============================================================
 */

export const getCategories = async () => {
  const categories = await Category.find({
    isActive: true,
  }).sort({
    sortOrder: 1,
    name: 1,
    _id: 1,
  });

  /*
   * ------------------------------------------------------------
   * LOAD CATEGORY APPEARANCE OVERRIDES IN BULK
   * ------------------------------------------------------------
   */

  const appearanceMap = await getActiveAppearanceMap(
    'category',
    categories.map((category) => category._id),
  );

  /*
   * ------------------------------------------------------------
   * ATTACH APPEARANCE
   * ------------------------------------------------------------
   */

  return categories.map((category) => ({
    ...category.toObject(),

    appearance:
      appearanceMap.get(category._id.toString()) ?? null,
  }));
};

/*
 * ============================================================
 * GET PUBLIC CATEGORY BY ID
 * ============================================================
 *
 * Only active category can be accessed publicly.
 *
 * Includes active storefront appearance override.
 * ============================================================
 */

export const getCategoryById = async (
  categoryId: string,
) => {
  if (!Types.ObjectId.isValid(categoryId)) {
    throw new Error('INVALID_CATEGORY_ID');
  }

  const category = await Category.findOne({
    _id: categoryId,
    isActive: true,
  });

  if (!category) {
    throw new Error('CATEGORY_NOT_FOUND');
  }

  /*
   * ------------------------------------------------------------
   * LOAD CATEGORY APPEARANCE
   * ------------------------------------------------------------
   */

  const appearance = await getActiveAppearance(
    'category',
    category._id,
  );

  return {
    ...category.toObject(),

    appearance: appearance ?? null,
  };
};

/*
 * ============================================================
 * GET ADMIN CATEGORIES
 * ============================================================
 *
 * Supports:
 * - Pagination
 * - Search
 * - Active / inactive filtering
 * - Total product count
 * - Active product count
 *
 * Default admin ordering:
 *
 * 1. sortOrder ASC
 * 2. name ASC
 * 3. _id ASC
 *
 * Product active state is determined by:
 * status === 'active'
 *
 * Appearance is intentionally not included here.
 * Admin appearance is managed separately.
 * ============================================================
 */

export const getAdminCategories = async (
  params: GetAdminCategoriesParams,
) => {
  const page = Math.max(1, params.page ?? 1);

  const limit = Math.min(
    100,
    Math.max(1, params.limit ?? 10),
  );

  const skip = (page - 1) * limit;

  const search = params.search?.trim();
  const status = params.status ?? 'all';

  /*
   * ------------------------------------------------------------
   * CATEGORY FILTER
   * ------------------------------------------------------------
   */

  const match: Record<string, unknown> = {};

  if (status === 'active') {
    match.isActive = true;
  }

  if (status === 'inactive') {
    match.isActive = false;
  }

  /*
   * Search by category name or slug.
   */
  if (search) {
    match.$or = [
      {
        name: {
          $regex: search,
          $options: 'i',
        },
      },
      {
        slug: {
          $regex: search,
          $options: 'i',
        },
      },
    ];
  }

  /*
   * ------------------------------------------------------------
   * FETCH CATEGORIES + TOTAL COUNT
   * ------------------------------------------------------------
   */

  const [categories, total] = await Promise.all([
    Category.aggregate([
      {
        $match: match,
      },

      /*
       * --------------------------------------------------------
       * PRODUCT STATISTICS
       * --------------------------------------------------------
       */

      {
  $lookup: {
    from: Product.collection.name,

    let: {
      categoryId: '$_id',
    },

    pipeline: [
      {
        $match: {
          $expr: {
            $or: [
              /*
               * Canonical multi-category field.
               *
               * Product is counted when this category
               * exists inside categories[].
               */
              {
                $in: [
                  '$$categoryId',
                  {
                    $ifNull: ['$categories', []],
                  },
                ],
              },

              /*
               * Legacy single-category field.
               *
               * Kept for backward compatibility.
               */
              {
                $eq: [
                  '$category',
                  '$$categoryId',
                ],
              },
            ],
          },
        },
      },

      {
        $group: {
          _id: null,

          /*
           * All products assigned to this category.
           *
           * Includes:
           * - active
           * - inactive
           * - draft
           */
          totalProducts: {
            $sum: 1,
          },

          /*
           * Only products with status === active.
           */
          activeProducts: {
            $sum: {
              $cond: [
                {
                  $eq: [
                    '$status',
                    'active',
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ],

    as: 'productStats',
  },
},

      /*
       * --------------------------------------------------------
       * ADD PRODUCT COUNTS
       * --------------------------------------------------------
       */

      {
        $addFields: {
          totalProducts: {
            $ifNull: [
              {
                $arrayElemAt: [
                  '$productStats.totalProducts',
                  0,
                ],
              },
              0,
            ],
          },

          activeProducts: {
            $ifNull: [
              {
                $arrayElemAt: [
                  '$productStats.activeProducts',
                  0,
                ],
              },
              0,
            ],
          },
        },
      },

      /*
       * Remove internal aggregation field.
       */
      {
        $project: {
          productStats: 0,
        },
      },

      /*
       * Merchandising ordering.
       */
      {
        $sort: {
          sortOrder: 1,
          name: 1,
          _id: 1,
        },
      },

      /*
       * Pagination.
       */
      {
        $skip: skip,
      },

      {
        $limit: limit,
      },
    ]),

    Category.countDocuments(match),
  ]);

  return {
    categories,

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
 * GET ADMIN CATEGORY BY ID
 * ============================================================
 *
 * Admin can view both active and inactive categories.
 *
 * Also returns:
 * - totalProducts
 * - activeProducts
 *
 * Product active state is determined by:
 * status === 'active'
 *
 * Appearance is intentionally not included here.
 * Admin appearance is managed separately.
 * ============================================================
 */

export const getAdminCategoryById = async (
  categoryId: string,
) => {
  if (!Types.ObjectId.isValid(categoryId)) {
    throw new Error('INVALID_CATEGORY_ID');
  }

  const result = await Category.aggregate([
    {
      $match: {
        _id: new Types.ObjectId(categoryId),
      },
    },

    /*
     * ----------------------------------------------------------
     * PRODUCT STATISTICS
     * ----------------------------------------------------------
     */

    {
      $lookup: {
        from: Product.collection.name,

        let: {
          categoryId: '$_id',
        },

        pipeline: [
          {
            $match: {
              $expr: {
                $eq: ['$category', '$$categoryId'],
              },
            },
          },

          {
            $group: {
              _id: null,

              totalProductCount: {
                $sum: 1,
              },

              activeProductCount: {
                $sum: {
                  $cond: [
                    {
                      $eq: ['$status', 'active'],
                    },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ],

        as: 'productStats',
      },
    },

    /*
     * ----------------------------------------------------------
     * ADD PRODUCT COUNTS
     * ----------------------------------------------------------
     */

    {
      $addFields: {
        totalProducts: {
          $ifNull: [
            {
              $arrayElemAt: [
                '$productStats.totalProductCount',
                0,
              ],
            },
            0,
          ],
        },

        activeProducts: {
          $ifNull: [
            {
              $arrayElemAt: [
                '$productStats.activeProductCount',
                0,
              ],
            },
            0,
          ],
        },
      },
    },

    /*
     * Remove internal aggregation field.
     */
    {
      $project: {
        productStats: 0,
      },
    },
  ]);

  if (!result.length) {
    throw new Error('CATEGORY_NOT_FOUND');
  }

  return result[0];
};

/*
 * ============================================================
 * UPDATE CATEGORY
 * ============================================================
 *
 * Admin can update only active categories.
 *
 * sortOrder is intentionally NOT accepted here.
 *
 * Merchandising order is controlled exclusively through:
 * PATCH /category/reorder
 *
 * Image behavior:
 *
 * undefined -> keep existing image
 * null      -> remove existing image
 * object    -> replace/add image
 * ============================================================
 */

export const updateCategory = async (
  categoryId: string,
  data: UpdateCategoryInput,
) => {
  if (!Types.ObjectId.isValid(categoryId)) {
    throw new Error('INVALID_CATEGORY_ID');
  }

  const category = await Category.findOne({
    _id: categoryId,
    isActive: true,
  });

  if (!category) {
    throw new Error('CATEGORY_NOT_FOUND');
  }

  /*
   * ------------------------------------------------------------
   * NAME DUPLICATE CHECK
   * ------------------------------------------------------------
   */

  if (data.name && data.name !== category.name) {
    const existingName = await Category.exists({
      name: data.name,
      _id: {
        $ne: categoryId,
      },
      isActive: true,
    });

    if (existingName) {
      throw new Error('CATEGORY_NAME_ALREADY_EXISTS');
    }
  }

  /*
   * ------------------------------------------------------------
   * SLUG DUPLICATE CHECK
   * ------------------------------------------------------------
   */

  if (data.slug && data.slug !== category.slug) {
    const existingSlug = await Category.exists({
      slug: data.slug,
      _id: {
        $ne: categoryId,
      },
      isActive: true,
    });

    if (existingSlug) {
      throw new Error('CATEGORY_SLUG_ALREADY_EXISTS');
    }
  }

  /*
   * ------------------------------------------------------------
   * IMAGE
   * ------------------------------------------------------------
   */

  const resolvedImage = await resolveCategoryImage(
    data.image,
  );

  /*
   * Do not assign image directly because
   * image needs special handling.
   */
  const { image: _image, ...categoryData } = data;

  Object.assign(category, categoryData);

  /*
   * Only change image when explicitly provided.
   */
  if (resolvedImage !== undefined) {
    category.set('image', resolvedImage);
  }

  return category.save();
};

/*
 * ============================================================
 * REORDER CATEGORIES
 * ============================================================
 *
 * Admin-only merchandising operation.
 *
 * orderedIds MUST contain every currently active category
 * exactly once.
 *
 * Example:
 *
 * {
 *   orderedIds: [
 *     "category-3",
 *     "category-1",
 *     "category-2"
 *   ]
 * }
 *
 * Result:
 *
 * category-3 -> sortOrder 1
 * category-1 -> sortOrder 2
 * category-2 -> sortOrder 3
 *
 * Inactive categories are not reordered.
 * Existing inactive sortOrder values are preserved.
 * ============================================================
 */

export const reorderCategories = async (
  data: ReorderCategoryInput,
) => {
  const orderedIds = data.orderedIds;

  /*
   * ------------------------------------------------------------
   * DEFENSIVE DUPLICATE CHECK
   * ------------------------------------------------------------
   *
   * Validator already checks this, but service-level validation
   * protects the business rule even if this function is called
   * from another internal code path.
   * ------------------------------------------------------------
   */

  const uniqueIds = new Set(orderedIds);

  if (uniqueIds.size !== orderedIds.length) {
    throw new Error('DUPLICATE_CATEGORY_IDS');
  }

  /*
   * ------------------------------------------------------------
   * OBJECT ID VALIDATION
   * ------------------------------------------------------------
   */

  if (
    orderedIds.some(
      (id) => !Types.ObjectId.isValid(id),
    )
  ) {
    throw new Error('INVALID_CATEGORY_ID');
  }

  /*
   * ------------------------------------------------------------
   * LOAD ALL ACTIVE CATEGORIES
   * ------------------------------------------------------------
   *
   * This is intentionally used instead of only checking the
   * supplied IDs.
   *
   * It prevents accidental partial reordering.
   * ------------------------------------------------------------
   */

  const activeCategories = await Category.find({
    isActive: true,
  })
    .select('_id')
    .sort({
      sortOrder: 1,
      name: 1,
      _id: 1,
    })
    .lean();

  const activeCategoryIds = activeCategories.map(
    (category) => category._id.toString(),
  );

  /*
   * ------------------------------------------------------------
   * EXACT SET VALIDATION
   * ------------------------------------------------------------
   *
   * Reorder request must contain exactly all active categories.
   * ------------------------------------------------------------
   */

  if (orderedIds.length !== activeCategoryIds.length) {
    throw new Error('CATEGORY_REORDER_LIST_MISMATCH');
  }

  const activeCategoryIdSet = new Set(
    activeCategoryIds,
  );

  const containsUnknownCategory = orderedIds.some(
    (id) => !activeCategoryIdSet.has(id),
  );

  if (containsUnknownCategory) {
    throw new Error('CATEGORY_REORDER_LIST_MISMATCH');
  }

  /*
   * ------------------------------------------------------------
   * BULK UPDATE
   * ------------------------------------------------------------
   */

  const operations = orderedIds.map(
    (categoryId, index) => ({
      updateOne: {
        filter: {
          _id: new Types.ObjectId(categoryId),
          isActive: true,
        },
        update: {
          $set: {
            sortOrder: index + 1,
          },
        },
      },
    }),
  );

  if (operations.length > 0) {
    await Category.bulkWrite(operations);
  }

  /*
   * Return the categories in their new storefront order.
   */
  return getCategories();
};

/*
 * ============================================================
 * DEACTIVATE CATEGORY
 * ============================================================
 *
 * Business rule:
 *
 * A category cannot be deactivated when
 * it has one or more active products.
 *
 * Product is considered active when:
 * status === 'active'
 *
 * If activeProducts === 0:
 * -> category can be deactivated.
 * ============================================================
 */

export const deactivateCategory = async (
  categoryId: string,
) => {
  if (!Types.ObjectId.isValid(categoryId)) {
    throw new Error('INVALID_CATEGORY_ID');
  }

  const category = await Category.findOne({
    _id: categoryId,
    isActive: true,
  });

  if (!category) {
    throw new Error('CATEGORY_NOT_FOUND');
  }

  /*
   * ------------------------------------------------------------
   * ACTIVE PRODUCT CHECK
   * ------------------------------------------------------------
   */

  const activeProductCount =
    await Product.countDocuments({
      category: categoryId,
      status: 'active',
    });

  if (activeProductCount > 0) {
    throw new Error('CATEGORY_HAS_ACTIVE_PRODUCTS');
  }

  /*
   * ------------------------------------------------------------
   * SOFT DEACTIVATE
   * ------------------------------------------------------------
   */

  category.isActive = false;

  await category.save();

  return category;
};

/*
 * ============================================================
 * ACTIVATE CATEGORY
 * ============================================================
 */

export const activateCategory = async (
  categoryId: string,
) => {
  if (!Types.ObjectId.isValid(categoryId)) {
    throw new Error('INVALID_CATEGORY_ID');
  }

  const category = await Category.findById(categoryId);

  if (!category) {
    throw new Error('CATEGORY_NOT_FOUND');
  }

  /*
   * Already active.
   * No database write required.
   */
  if (category.isActive) {
    return category;
  }

  /*
   * IMPORTANT:
   *
   * Existing sortOrder is intentionally preserved.
   *
   * This means:
   * deactivate -> activate
   *
   * does not unexpectedly move the category to the end.
   */

  category.isActive = true;

  await category.save();

  return category;
};

/*
 * ============================================================
 * BACKWARD COMPATIBILITY
 * ============================================================
 *
 * Existing code may still call deleteCategory().
 *
 * Since category deletion is actually a soft deactivation,
 * keep the old service name as an alias temporarily.
 *
 * New code should use deactivateCategory().
 * ============================================================
 */

export const deleteCategory = deactivateCategory;

/*
 * ============================================================
 * GET CATEGORY BY SLUG
 * ============================================================
 *
 * Public API only returns active categories.
 *
 * Includes active storefront appearance override.
 * ============================================================
 */

export const getCategoryBySlug = async (
  slug: string,
) => {
  const category = await Category.findOne({
    slug: slug.toLowerCase(),
    isActive: true,
  });

  if (!category) {
    throw new Error('CATEGORY_NOT_FOUND');
  }

  /*
   * ------------------------------------------------------------
   * LOAD CATEGORY APPEARANCE
   * ------------------------------------------------------------
   */

  const appearance = await getActiveAppearance(
    'category',
    category._id,
  );

  return {
    ...category.toObject(),

    appearance: appearance ?? null,
  };
};