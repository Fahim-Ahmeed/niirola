import mongoose from 'mongoose';

import { connectDatabase } from '../config/database';
import { Brand } from '../models/brand.model';

const backfillBrandSortOrder = async () => {
  await connectDatabase();

  const brands = await Brand.find({})
    .select('_id name sortOrder')
    .sort({
      name: 1,
      _id: 1,
    })
    .lean();

  if (brands.length === 0) {
    console.log('No brands found. Nothing to migrate.');
    return;
  }

  const operations = brands.map((brand, index) => ({
    updateOne: {
      filter: { _id: brand._id },
      update: {
        $set: {
          sortOrder: index + 1,
        },
      },
    },
  }));

  const result = await Brand.bulkWrite(operations);

  console.log('\nBrand sortOrder backfill completed.');
  console.log(`Brands processed: ${brands.length}`);
  console.log(`Documents modified: ${result.modifiedCount}`);

  console.log('\nFinal brand order:');

  const updatedBrands = await Brand.find({})
    .select('_id name sortOrder isActive')
    .sort({
      sortOrder: 1,
      name: 1,
      _id: 1,
    })
    .lean();

  updatedBrands.forEach((brand) => {
    console.log(
      `${brand.sortOrder}. ${brand.name} [${
        brand.isActive ? 'active' : 'inactive'
      }]`,
    );
  });
};

backfillBrandSortOrder()
  .catch((error) => {
    console.error('Brand sortOrder backfill failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });