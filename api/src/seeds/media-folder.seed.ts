import { MediaFolder } from '../models/media-folder.model';

const SYSTEM_MEDIA_FOLDERS = [
  {
    name: 'Products',
    slug: 'products',
    cloudinaryPath: 'niirola/products',
    description: 'Product images',
  },
  {
    name: 'Product Variants',
    slug: 'product-variants',
    cloudinaryPath: 'niirola/product-variants',
    description: 'Product variant images',
  },
  {
    name: 'Bundles',
    slug: 'bundles',
    cloudinaryPath: 'niirola/bundles',
    description: 'Bundle and combo images',
  },
  {
    name: 'Categories',
    slug: 'categories',
    cloudinaryPath: 'niirola/categories',
    description: 'Category images',
  },
  {
    name: 'Brands',
    slug: 'brands',
    cloudinaryPath: 'niirola/brands',
    description: 'Brand logos and images',
  },
  {
    name: 'Banners',
    slug: 'banners',
    cloudinaryPath: 'niirola/banners',
    description: 'Website banner images',
  },
  {
    name: 'Reviews',
    slug: 'reviews',
    cloudinaryPath: 'niirola/reviews',
    description: 'Customer review images',
  },
  {
    name: 'Users',
    slug: 'users',
    cloudinaryPath: 'niirola/users',
    description: 'User profile images',
  },
  {
    name: 'Content',
    slug: 'content',
    cloudinaryPath: 'niirola/content',
    description: 'General website content media',
  },
] as const;

export const seedSystemMediaFolders = async () => {
  for (const folder of SYSTEM_MEDIA_FOLDERS) {
    await MediaFolder.updateOne(
      {
        slug: folder.slug,
      },
      {
        $set: {
          name: folder.name,
          cloudinaryPath: folder.cloudinaryPath,
          description: folder.description,
          isSystem: true,
          isActive: true,
        },
        $setOnInsert: {
          slug: folder.slug,
        },
      },
      {
        upsert: true,
      },
    );

    console.log(`[media-folder-seed] ${folder.slug} ready.`);
  }

  return MediaFolder.find({
    isSystem: true,
    isActive: true,
  }).sort({
    name: 1,
  });
};
