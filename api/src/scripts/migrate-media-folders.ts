import 'dotenv/config';
import mongoose from 'mongoose';

import { Media } from '../models/media.model';
import { MediaFolder } from '../models/media-folder.model';

const SYSTEM_FOLDER_MAP = [
  {
    oldFolder: 'niirola/products',
    slug: 'products',
  },
  {
    oldFolder: 'niirola/product-variants',
    slug: 'product-variants',
  },
  {
    oldFolder: 'niirola/bundles',
    slug: 'bundles',
  },
  {
    oldFolder: 'niirola/categories',
    slug: 'categories',
  },
  {
    oldFolder: 'niirola/brands',
    slug: 'brands',
  },
  {
    oldFolder: 'niirola/banners',
    slug: 'banners',
  },
  {
    oldFolder: 'niirola/reviews',
    slug: 'reviews',
  },
  {
    oldFolder: 'niirola/users',
    slug: 'users',
  },
  {
    oldFolder: 'niirola/content',
    slug: 'content',
  },
] as const;

export const migrateMediaFolders = async () => {
  let totalMatched = 0;
  let totalModified = 0;

  for (const mapping of SYSTEM_FOLDER_MAP) {
    const folder = await MediaFolder.findOne({
      slug: mapping.slug,
      isSystem: true,
      isActive: true,
    }).select('_id slug');

    if (!folder) {
      throw new Error(`SYSTEM_MEDIA_FOLDER_NOT_FOUND: ${mapping.slug}`);
    }

    const result = await Media.collection.updateMany(
      {
        folder: mapping.oldFolder,
      },
      {
        $set: {
          folder: folder._id,
        },
      },
    );

    totalMatched += result.matchedCount;
    totalModified += result.modifiedCount;

    console.log(
      `[media-folder-migration] ` +
        `${mapping.oldFolder} -> ${folder._id} | ` +
        `matched: ${result.matchedCount} | ` +
        `modified: ${result.modifiedCount}`,
    );
  }

  console.log(`[media-folder-migration] Total matched: ${totalMatched}`);

  console.log(`[media-folder-migration] Total modified: ${totalModified}`);

  return {
    totalMatched,
    totalModified,
  };
};

const verifyLegacyMediaFolders = async () => {
  let remainingLegacyDocuments = 0;

  for (const mapping of SYSTEM_FOLDER_MAP) {
    const count = await Media.collection.countDocuments({
      folder: mapping.oldFolder,
    });

    if (count > 0) {
      console.error(
        `[media-folder-migration] WARNING: ` +
          `${count} legacy documents remain for ${mapping.oldFolder}`,
      );

      remainingLegacyDocuments += count;
    }
  }

  return remainingLegacyDocuments;
};

const run = async () => {
  const { MONGODB_URI } = process.env;

  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is required');
  }

  await mongoose.connect(MONGODB_URI);

  console.log('MongoDB connected.');

  try {
    await migrateMediaFolders();

    const remainingLegacyDocuments = await verifyLegacyMediaFolders();

    if (remainingLegacyDocuments > 0) {
      throw new Error(
        `MEDIA_FOLDER_MIGRATION_INCOMPLETE: ` +
          `${remainingLegacyDocuments} legacy media documents remain.`,
      );
    }

    console.log('Media folder migration completed successfully.');
  } finally {
    await mongoose.disconnect();

    console.log('MongoDB disconnected.');
  }
};

run().catch((error) => {
  console.error('MEDIA FOLDER MIGRATION FAILED:', error);

  process.exit(1);
});
