import { Types } from 'mongoose';

import { Brand, Product } from '../models';

import { Media } from '../models/media.model';

import { getSystemMediaFolderBySlug } from './media-folder.service';

import {
  getActiveAppearance,
  getActiveAppearanceMap,
} from './storefront-appearance.service';

import {
  CreateBrandInput,
   ReorderBrandInput,
  UpdateBrandInput,
} from '../validators/brand.validators';

/*
 * ============================================================
 * TYPES
 * ============================================================
 */

type BrandLogoInput = CreateBrandInput['logo'] | UpdateBrandInput['logo'];

export type GetAdminBrandsQuery = {
  page?: number;
  limit?: number;
  search?: string;
  status?: 'active' | 'inactive' | 'all';
};
/*
 * ============================================================
 * GET NEXT BRAND SORT ORDER
 * ============================================================
 *
 * Used only when creating a completely new brand.
 *
 * Existing inactive brands keep their previous sortOrder
 * when reactivated.
 * ============================================================
 */

const getNextBrandSortOrder = async () => {
  const lastBrand = await Brand.findOne()
    .sort({
      sortOrder: -1,
      _id: -1,
    })
    .select('sortOrder')
    .lean();

  return (lastBrand?.sortOrder ?? 0) + 1;
};
/*
 * ============================================================
 * RESOLVE BRAND LOGO
 * ============================================================
 *
 * undefined -> keep existing logo
 * null      -> remove existing logo
 * object    -> validate and resolve Media Library item
 *
 * We never trust the URL coming from the client.
 * The URL/publicId are always resolved from Media.
 * ============================================================
 */

const resolveBrandLogo = async (logo: BrandLogoInput) => {
  if (logo === undefined) {
    return undefined;
  }

  if (logo === null) {
    return null;
  }

  if (!Types.ObjectId.isValid(logo.mediaId)) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_BRAND');
  }

  /*
   * Resolve the protected system media folder.
   *
   * Brand logos must always belong to:
   * MediaFolder.slug = "brands"
   */

  const brandMediaFolder =
    await getSystemMediaFolderBySlug('brands');

  /*
   * Media must belong to the Brand system folder
   * and must be an image.
   */

  const media = await Media.findOne({
    _id: logo.mediaId,
    folder: brandMediaFolder._id,
    resourceType: 'image',
  })
    .select(
      '_id publicId secureUrl resourceType format width height bytes folder altText',
    )
    .lean();

  if (!media) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_BRAND');
  }

  return {
    mediaId: media._id,
    url: media.secureUrl,
    publicId: media.publicId,
    alt: logo.alt ?? media.altText,
  };
};

/*
 * ============================================================
 * CREATE BRAND
 * ============================================================
 *
 * Rules:
 *
 * 1. Active brand with same name -> reject
 * 2. Active brand with same slug -> reject
 * 3. Exact inactive brand match -> reactivate
 * 4. Inactive name/slug conflict -> reject
 * 5. New brand -> create
 * ============================================================
 */

export const createBrand = async (data: CreateBrandInput) => {
  const normalizedName = data.name.trim();
  const normalizedSlug = data.slug.trim().toLowerCase();

  /*
   * ----------------------------------------------------------
   * FIND NAME CONFLICT
   * ----------------------------------------------------------
   */

  const existingName = await Brand.findOne({
    name: normalizedName,
  });

  /*
   * ----------------------------------------------------------
   * FIND SLUG CONFLICT
   * ----------------------------------------------------------
   */

  const existingSlug = await Brand.findOne({
    slug: normalizedSlug,
  });

  /*
   * ----------------------------------------------------------
   * EXACT INACTIVE BRAND
   * ----------------------------------------------------------
   *
   * Same name + same slug.
   *
   * Reactivate the existing document instead of creating
   * duplicate data.
   * ----------------------------------------------------------
   */

  if (
    existingName &&
    existingSlug &&
    existingName._id.equals(existingSlug._id) &&
    !existingName.isActive
  ) {
    const resolvedLogo = await resolveBrandLogo(data.logo);

    existingName.name = normalizedName;
    existingName.slug = normalizedSlug;
    existingName.description = data.description;
    existingName.isActive = true;

    /*
     * Only update logo when explicitly provided.
     */

    if (resolvedLogo !== undefined) {
      existingName.set('logo', resolvedLogo);
    }

    return existingName.save();
  }

  /*
   * ----------------------------------------------------------
   * NAME CONFLICT
   * ----------------------------------------------------------
   */

  if (existingName) {
    if (existingName.isActive) {
      throw new Error('BRAND_NAME_ALREADY_EXISTS');
    }

    /*
     * Inactive brand has the same name but a different slug.
     * Do not silently overwrite it.
     */

    throw new Error('BRAND_NAME_ALREADY_EXISTS');
  }

  /*
   * ----------------------------------------------------------
   * SLUG CONFLICT
   * ----------------------------------------------------------
   */

  if (existingSlug) {
    if (existingSlug.isActive) {
      throw new Error('BRAND_SLUG_ALREADY_EXISTS');
    }

    /*
     * Inactive brand has the same slug but a different name.
     * Do not silently overwrite it.
     */

    throw new Error('BRAND_SLUG_ALREADY_EXISTS');
  }

  /*
   * ----------------------------------------------------------
   * RESOLVE LOGO
   * ----------------------------------------------------------
   */

  const resolvedLogo = await resolveBrandLogo(data.logo);

  /*
   * ----------------------------------------------------------
   * CREATE NEW BRAND
   * ----------------------------------------------------------
   */

 const sortOrder = await getNextBrandSortOrder();

const brand = await Brand.create({
  name: normalizedName,
  slug: normalizedSlug,
  description: data.description,
  logo: resolvedLogo ?? null,
  isActive: data.isActive,
  sortOrder,
});
  return brand;
};

/*
 * ============================================================
 * GET PUBLIC BRANDS
 * ============================================================
 *
 * Customer-facing.
 *
 * Only active brands are returned.
 *
 * Appearance:
 * - Loaded in one bulk query
 * - No N+1 query
 * - Inactive overrides are ignored
 * ============================================================
 */

export const getBrands = async () => {
  const brands = await Brand.find({
    isActive: true,
  })
   .select(
  '_id name slug description logo isActive sortOrder createdAt updatedAt',
)
.sort({
  sortOrder: 1,
  name: 1,
  _id: 1,
})
    .lean();

  /*
   * ----------------------------------------------------------
   * LOAD ACTIVE BRAND APPEARANCE OVERRIDES
   * ----------------------------------------------------------
   */

  const appearanceMap = await getActiveAppearanceMap(
    'brand',
    brands.map((brand) => brand._id),
  );

  /*
   * ----------------------------------------------------------
   * ATTACH APPEARANCE
   * ----------------------------------------------------------
   */

  return brands.map((brand) => ({
    ...brand,
    appearance:
      appearanceMap.get(brand._id.toString()) ?? null,
  }));
};

/*
 * ============================================================
 * GET BRAND BY ID
 * ============================================================
 *
 * Customer-facing.
 *
 * Only active brands can be accessed.
 * ============================================================
 */

export const getBrandById = async (brandId: string) => {
  if (!Types.ObjectId.isValid(brandId)) {
    throw new Error('INVALID_BRAND_ID');
  }

  const brand = await Brand.findOne({
    _id: brandId,
    isActive: true,
  })
    .select(
  '_id name slug description logo isActive sortOrder createdAt updatedAt',
)
    .lean();

  if (!brand) {
    throw new Error('BRAND_NOT_FOUND');
  }

  /*
   * ----------------------------------------------------------
   * LOAD ACTIVE APPEARANCE
   * ----------------------------------------------------------
   */

  const appearance = await getActiveAppearance(
    'brand',
    brand._id,
  );

  return {
    ...brand,
    appearance: appearance ?? null,
  };
};

/*
 * ============================================================
 * GET BRAND BY SLUG
 * ============================================================
 *
 * Customer-facing SEO route.
 *
 * Example:
 *
 * /brands/maybelline
 * ============================================================
 */

export const getBrandBySlug = async (slug: string) => {
  const normalizedSlug = slug.trim().toLowerCase();

  const brand = await Brand.findOne({
    slug: normalizedSlug,
    isActive: true,
  })
    .select(
  '_id name slug description logo isActive sortOrder createdAt updatedAt',
)
    .lean();

  if (!brand) {
    throw new Error('BRAND_NOT_FOUND');
  }

  /*
   * ----------------------------------------------------------
   * LOAD ACTIVE APPEARANCE
   * ----------------------------------------------------------
   */

  const appearance = await getActiveAppearance(
    'brand',
    brand._id,
  );

  return {
    ...brand,
    appearance: appearance ?? null,
  };
};

/*
 * ============================================================
 * GET ADMIN BRANDS
 * ============================================================
 *
 * Admin-facing.
 *
 * Supports:
 *
 * - active + inactive brands
 * - search by name / slug
 * - status filter
 * - pagination
 * - active product count
 *
 * Appearance is intentionally NOT included here.
 * Appearance is managed separately.
 * ============================================================
 */

export const getAdminBrands = async ({
  page = 1,
  limit = 10,
  search,
  status = 'all',
}: GetAdminBrandsQuery) => {
  /*
   * ----------------------------------------------------------
   * NORMALIZE PAGINATION
   * ----------------------------------------------------------
   */

  const normalizedPage = Math.max(1, Math.floor(page));
  const normalizedLimit = Math.min(
    100,
    Math.max(1, Math.floor(limit)),
  );

  const skip = (normalizedPage - 1) * normalizedLimit;

  /*
   * ----------------------------------------------------------
   * MATCH FILTER
   * ----------------------------------------------------------
   */

  const match: Record<string, unknown> = {};

  /*
   * ----------------------------------------------------------
   * STATUS FILTER
   * ----------------------------------------------------------
   */

  if (status === 'active') {
    match.isActive = true;
  }

  if (status === 'inactive') {
    match.isActive = false;
  }

  /*
   * ----------------------------------------------------------
   * SEARCH
   * ----------------------------------------------------------
   */

  const normalizedSearch = search?.trim();

  if (normalizedSearch) {
    const searchRegex = new RegExp(
      normalizedSearch.replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&',
      ),
      'i',
    );

    match.$or = [
      {
        name: searchRegex,
      },
      {
        slug: searchRegex,
      },
    ];
  }

  /*
   * ----------------------------------------------------------
   * AGGREGATION
   * ----------------------------------------------------------
   */

  const [result] = await Brand.aggregate([
    {
      $match: match,
    },

    /*
     * --------------------------------------------------------
     * ACTIVE PRODUCT COUNT
     * --------------------------------------------------------
     */

    {
      $lookup: {
        from: Product.collection.name,
        let: {
          brandId: '$_id',
        },
        pipeline: [
          {
            $match: {
              $expr: {
                $eq: ['$brand', '$$brandId'],
              },
            },
          },
          {
            $group: {
              _id: null,
              totalProducts: {
                $sum: 1,
              },
              activeProducts: {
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

    {
      $project: {
        productStats: 0,
      },
    },

    /*
     * --------------------------------------------------------
     * SORT
     * --------------------------------------------------------
     */

    {
       $sort: {
    sortOrder: 1,
    name: 1,
    _id: 1,
  },
    },

    /*
     * --------------------------------------------------------
     * PAGINATION + TOTAL
     * --------------------------------------------------------
     */

    {
      $facet: {
        brands: [
          {
            $skip: skip,
          },
          {
            $limit: normalizedLimit,
          },
        ],

        total: [
          {
            $count: 'count',
          },
        ],
      },
    },
  ]);

  const brands = result?.brands ?? [];
  const total = result?.total?.[0]?.count ?? 0;

  return {
    brands,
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
 * GET ADMIN BRAND BY ID
 * ============================================================
 *
 * Admin can view both active and inactive brands.
 *
 * Includes:
 *
 * - brand information
 * - active product count
 * - total product count
 *
 * Appearance is intentionally NOT included here.
 * ============================================================
 */

export const getAdminBrandById = async (brandId: string) => {
  if (!Types.ObjectId.isValid(brandId)) {
    throw new Error('INVALID_BRAND_ID');
  }

  const [brand] = await Brand.aggregate([
    {
      $match: {
        _id: new Types.ObjectId(brandId),
      },
    },

    /*
     * --------------------------------------------------------
     * PRODUCT COUNTS
     * --------------------------------------------------------
     */

    {
      $lookup: {
        from: Product.collection.name,
        let: {
          brandId: '$_id',
        },
        pipeline: [
          {
            $match: {
              $expr: {
                $eq: ['$brand', '$$brandId'],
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

    {
      $project: {
        productStats: 0,
      },
    },
  ]);

  if (!brand) {
    throw new Error('BRAND_NOT_FOUND');
  }

  return brand;
};
/*
 * ============================================================
 * REORDER BRANDS
 * ============================================================
 *
 * Rules:
 *
 * - Only active brands can be reordered
 * - Every active brand ID must be included exactly once
 * - Duplicate IDs are rejected
 * - Unknown / inactive IDs are rejected
 * - One bulkWrite operation updates the entire order
 *
 * Inactive brands keep their existing sortOrder.
 * ============================================================
 */

export const reorderBrands = async (
  data: ReorderBrandInput,
) => {
  const orderedIds = data.orderedIds;

  /*
   * ----------------------------------------------------------
   * DUPLICATE CHECK
   * ----------------------------------------------------------
   */

  const uniqueIds = new Set(orderedIds);

  if (uniqueIds.size !== orderedIds.length) {
    throw new Error('DUPLICATE_BRAND_IDS');
  }

  /*
   * ----------------------------------------------------------
   * OBJECT ID VALIDATION
   * ----------------------------------------------------------
   */

  if (
    orderedIds.some(
      (id) => !Types.ObjectId.isValid(id),
    )
  ) {
    throw new Error('INVALID_BRAND_ID');
  }

  /*
   * ----------------------------------------------------------
   * GET ALL ACTIVE BRANDS
   * ----------------------------------------------------------
   */

  const activeBrands = await Brand.find({
    isActive: true,
  })
    .select('_id')
    .sort({
      sortOrder: 1,
      name: 1,
      _id: 1,
    })
    .lean();

  const activeBrandIds = activeBrands.map(
    (brand) => brand._id.toString(),
  );

  /*
   * ----------------------------------------------------------
   * EXACT COUNT CHECK
   * ----------------------------------------------------------
   */

  if (orderedIds.length !== activeBrandIds.length) {
    throw new Error('BRAND_REORDER_LIST_MISMATCH');
  }

  /*
   * ----------------------------------------------------------
   * UNKNOWN / INACTIVE BRAND CHECK
   * ----------------------------------------------------------
   */

  const activeBrandIdSet = new Set(activeBrandIds);

  const containsUnknownBrand = orderedIds.some(
    (id) => !activeBrandIdSet.has(id),
  );

  if (containsUnknownBrand) {
    throw new Error('BRAND_REORDER_LIST_MISMATCH');
  }

  /*
   * ----------------------------------------------------------
   * BULK UPDATE
   * ----------------------------------------------------------
   */

  const operations = orderedIds.map(
    (brandId, index) => ({
      updateOne: {
        filter: {
          _id: new Types.ObjectId(brandId),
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
    await Brand.bulkWrite(operations);
  }

  /*
   * ----------------------------------------------------------
   * RETURN UPDATED PUBLIC ORDER
   * ----------------------------------------------------------
   */

  return getBrands();
};
/*
 * ============================================================
 * UPDATE BRAND
 * ============================================================
 *
 * Supports:
 *
 * - name
 * - slug
 * - description
 * - logo
 * - isActive
 *
 * Deactivation is protected by active product check.
 * ============================================================
 */

export const updateBrand = async (
  brandId: string,
  data: UpdateBrandInput,
) => {
  if (!Types.ObjectId.isValid(brandId)) {
    throw new Error('INVALID_BRAND_ID');
  }

  const brand = await Brand.findById(brandId);

  if (!brand) {
    throw new Error('BRAND_NOT_FOUND');
  }

  /*
   * ----------------------------------------------------------
   * NORMALIZED VALUES
   * ----------------------------------------------------------
   */

  const normalizedName =
    data.name !== undefined
      ? data.name.trim()
      : undefined;

  const normalizedSlug =
    data.slug !== undefined
      ? data.slug.trim().toLowerCase()
      : undefined;

  /*
   * ----------------------------------------------------------
   * NAME DUPLICATE CHECK
   * ----------------------------------------------------------
   */

  if (
    normalizedName !== undefined &&
    normalizedName !== brand.name
  ) {
    const existingName = await Brand.exists({
      name: normalizedName,
      _id: {
        $ne: brandId,
      },
    });

    if (existingName) {
      throw new Error('BRAND_NAME_ALREADY_EXISTS');
    }
  }

  /*
   * ----------------------------------------------------------
   * SLUG DUPLICATE CHECK
   * ----------------------------------------------------------
   */

  if (
    normalizedSlug !== undefined &&
    normalizedSlug !== brand.slug
  ) {
    const existingSlug = await Brand.exists({
      slug: normalizedSlug,
      _id: {
        $ne: brandId,
      },
    });

    if (existingSlug) {
      throw new Error('BRAND_SLUG_ALREADY_EXISTS');
    }
  }

  /*
   * ----------------------------------------------------------
   * DEACTIVATION PROTECTION
   * ----------------------------------------------------------
   *
   * A brand cannot become inactive while an active product
   * is still using it.
   * ----------------------------------------------------------
   */

  if (
    data.isActive === false &&
    brand.isActive === true
  ) {
    const activeProductCount =
      await Product.countDocuments({
        brand: brandId,
        status: 'active',
      });

    if (activeProductCount > 0) {
      throw new Error('BRAND_HAS_ACTIVE_PRODUCTS');
    }
  }

  /*
   * ----------------------------------------------------------
   * RESOLVE LOGO
   * ----------------------------------------------------------
   */

  const resolvedLogo = await resolveBrandLogo(data.logo);

  /*
   * ----------------------------------------------------------
   * PREPARE UPDATE
   * ----------------------------------------------------------
   */

  const {
    name: _name,
    slug: _slug,
    logo: _logo,
    ...restData
  } = data;

  Object.assign(brand, restData);

  if (normalizedName !== undefined) {
    brand.name = normalizedName;
  }

  if (normalizedSlug !== undefined) {
    brand.slug = normalizedSlug;
  }

  /*
   * Only update logo when explicitly provided.
   */

  if (resolvedLogo !== undefined) {
    brand.set('logo', resolvedLogo);
  }

  return brand.save();
};

/*
 * ============================================================
 * DEACTIVATE BRAND
 * ============================================================
 *
 * Soft delete.
 *
 * A brand cannot be deactivated while it has active products.
 * ============================================================
 */

export const deactivateBrand = async (brandId: string) => {
  if (!Types.ObjectId.isValid(brandId)) {
    throw new Error('INVALID_BRAND_ID');
  }

  const brand = await Brand.findById(brandId);

  if (!brand) {
    throw new Error('BRAND_NOT_FOUND');
  }

  if (!brand.isActive) {
    throw new Error('BRAND_ALREADY_INACTIVE');
  }

  /*
   * ----------------------------------------------------------
   * ACTIVE PRODUCT CHECK
   * ----------------------------------------------------------
   */

  const activeProductCount =
    await Product.countDocuments({
      brand: brandId,
      status: 'active',
    });

  if (activeProductCount > 0) {
    throw new Error('BRAND_HAS_ACTIVE_PRODUCTS');
  }

  /*
   * ----------------------------------------------------------
   * SOFT DELETE
   * ----------------------------------------------------------
   */

  brand.isActive = false;

  await brand.save();

  return brand;
};

/*
 * ============================================================
 * ACTIVATE BRAND
 * ============================================================
 */

export const activateBrand = async (brandId: string) => {
  if (!Types.ObjectId.isValid(brandId)) {
    throw new Error('INVALID_BRAND_ID');
  }

  const brand = await Brand.findById(brandId);

  if (!brand) {
    throw new Error('BRAND_NOT_FOUND');
  }

  if (brand.isActive) {
    throw new Error('BRAND_ALREADY_ACTIVE');
  }

  brand.isActive = true;

  await brand.save();

  return brand;
};