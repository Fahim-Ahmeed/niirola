import mongoose from 'mongoose';

import { connectDatabase } from '../config/database';
import { Category } from '../models/category.model';

const backfillCategorySortOrder = async () => {
  await connectDatabase();

  const categories = await Category.find({})
    .select('_id name sortOrder')
    .sort({
      name: 1,
      _id: 1,
    })
    .lean();

  if (categories.length === 0) {
    console.log('No categories found. Nothing to migrate.');
    return;
  }

  const operations = categories.map((category, index) => ({
    updateOne: {
      filter: {
        _id: category._id,
      },
      update: {
        $set: {
          sortOrder: index + 1,
        },
      },
    },
  }));

  const result = await Category.bulkWrite(operations);

  console.log('\nCategory sortOrder backfill completed.');
  console.log(`Categories processed: ${categories.length}`);
  console.log(`Documents modified: ${result.modifiedCount}`);

  console.log('\nFinal category order:');

  const updatedCategories = await Category.find({})
    .select('_id name sortOrder isActive')
    .sort({
      sortOrder: 1,
      name: 1,
      _id: 1,
    })
    .lean();

  updatedCategories.forEach((category) => {
    console.log(
      `${category.sortOrder}. ${category.name} [${
        category.isActive ? 'active' : 'inactive'
      }]`,
    );
  });
};

backfillCategorySortOrder()
  .catch((error) => {
    console.error('Category sortOrder backfill failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });