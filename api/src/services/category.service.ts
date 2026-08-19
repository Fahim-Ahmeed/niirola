import { Types } from 'mongoose';
import { Category } from '../models';
import { CreateCategoryInput, UpdateCategoryInput } from '../validators/category.validators';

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

    existingCategory.name = data.name;
    existingCategory.slug = data.slug;
    existingCategory.description = data.description;
    existingCategory.isActive = true;

    return existingCategory.save();
  }

  const category = await Category.create({
    name: data.name,
    slug: data.slug,
    description: data.description,
    isActive: data.isActive,
  });

  return category;
};

export const getCategories = async () => {
  return Category.find({
    isActive: true,
  }).sort({
    name: 1,
  });
};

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

  if (data.name && data.name !== category.name) {
    const existingName = await Category.exists({
      name: data.name,
      _id: { $ne: categoryId },
    });

    if (existingName) {
      throw new Error('CATEGORY_NAME_ALREADY_EXISTS');
    }
  }

  if (data.slug && data.slug !== category.slug) {
    const existingSlug = await Category.exists({
      slug: data.slug,
      _id: { $ne: categoryId },
    });

    if (existingSlug) {
      throw new Error('CATEGORY_SLUG_ALREADY_EXISTS');
    }
  }

  Object.assign(category, data);

  return category.save();
};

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

  category.isActive = false;

  await category.save();

  return category;
};
