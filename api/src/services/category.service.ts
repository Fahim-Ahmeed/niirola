import { Types } from 'mongoose';

import { Category, Product } from '../models';
import { Media } from '../models/media.model';

import { CreateCategoryInput, UpdateCategoryInput } from '../validators/category.validators';

const CATEGORY_MEDIA_FOLDER = 'niirola/categories' as const;

type CategoryImageInput = CreateCategoryInput['image'] | UpdateCategoryInput['image'];

const resolveCategoryImage = async (image: CategoryImageInput | null) => {
  if (image === undefined) {
    return undefined;
  }

  if (image === null) {
    return null;
  }

  if (!Types.ObjectId.isValid(image.mediaId)) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_CATEGORY');
  }

  const media = await Media.findOne({
    _id: image.mediaId,
    folder: CATEGORY_MEDIA_FOLDER,
    resourceType: 'image',
  })
    .select('_id publicId secureUrl resourceType format width height bytes folder altText')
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
 * CREATE CATEGORY
 * ============================================================
 */

export const createCategory = async (data: CreateCategoryInput) => {
  const existingCategory = await Category.findOne({
    $or: [{ name: data.name }, { slug: data.slug }],
  });

  if (existingCategory) {
    if (existingCategory.isActive) {
      if (existingCategory.name === data.name) {
        throw new Error('CATEGORY_NAME_ALREADY_EXISTS');
      }

      throw new Error('CATEGORY_SLUG_ALREADY_EXISTS');
    }

    /*
     * Existing category is inactive.
     * Reactivate it instead of creating duplicate data.
     */

    const resolvedImage = await resolveCategoryImage(data.image);

    existingCategory.name = data.name;
    existingCategory.slug = data.slug;
    existingCategory.description = data.description;
    existingCategory.isActive = true;

    /*
     * Only change image when explicitly provided.
     */
    if (resolvedImage !== undefined) {
      existingCategory.set('image', resolvedImage);
    }

    return existingCategory.save();
  }

  const resolvedImage = await resolveCategoryImage(data.image);

  const category = await Category.create({
    name: data.name,
    slug: data.slug,
    description: data.description,
    image: resolvedImage ?? null,
    isActive: data.isActive,
  });

  return category;
};

/*
 * ============================================================
 * GET CATEGORIES
 * ============================================================
 */

export const getCategories = async () => {
  return Category.find({
    isActive: true,
  }).sort({
    name: 1,
  });
};

/*
 * ============================================================
 * GET CATEGORY BY ID
 * ============================================================
 */

export const getCategoryById = async (categoryId: string) => {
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

  return category;
};

/*
 * ============================================================
 * UPDATE CATEGORY
 * ============================================================
 */

export const updateCategory = async (categoryId: string, data: UpdateCategoryInput) => {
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
      _id: { $ne: categoryId },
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
      _id: { $ne: categoryId },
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
   *
   * undefined -> keep existing image
   * null      -> remove existing image
   * object    -> replace/add image
   */

  const resolvedImage = await resolveCategoryImage(data.image);

  const { image: _image, ...categoryData } = data;

  Object.assign(category, categoryData);

  if (resolvedImage !== undefined) {
    category.set('image', resolvedImage);
  }

  return category.save();
};

/*
 * ============================================================
 * DELETE / DEACTIVATE CATEGORY
 * ============================================================
 */

export const deleteCategory = async (categoryId: string) => {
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

  const activeProductCount = await Product.countDocuments({
    category: categoryId,
    isActive: true,
  });

  if (activeProductCount > 0) {
    throw new Error('CATEGORY_HAS_ACTIVE_PRODUCTS');
  }

  /*
   * ------------------------------------------------------------
   * SOFT DELETE
   * ------------------------------------------------------------
   */

  category.isActive = false;

  await category.save();

  return category;
};

/*
 * ============================================================
 * GET CATEGORY BY SLUG
 * ============================================================
 */

export const getCategoryBySlug = async (slug: string) => {
  const category = await Category.findOne({
    slug: slug.toLowerCase(),
    isActive: true,
  });

  if (!category) {
    throw new Error('CATEGORY_NOT_FOUND');
  }

  return category;
};
