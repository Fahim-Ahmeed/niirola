import 'dotenv/config';

import mongoose from 'mongoose';

const mongoUri = process.env.MONGODB_URI;

console.log('Starting district inspection...');

if (!mongoUri) {
  throw new Error('MONGODB_URI is not configured.');
}

const inspectDistricts = async () => {
  console.log('Connecting to MongoDB...');

  await mongoose.connect(mongoUri);

  console.log('Connected.');

  const collection = mongoose.connection.collection('districts');

  const districts = await collection
    .find(
      {
        isActive: true,
      },
      {
        projection: {
          _id: 1,
          name: 1,
          code: 1,
          division: 1,
        },
      },
    )
    .sort({
      name: 1,
    })
    .toArray();

  console.log('');
  console.log('==============================');
  console.log('ACTIVE DISTRICTS');
  console.log('==============================');

  for (const district of districts) {
    console.log(
      JSON.stringify(
        {
          id: district._id,
          name: district.name,
          code: district.code,
          division: district.division,
        },
        null,
        2,
      ),
    );
  }

  console.log('==============================');
  console.log('');

  await mongoose.disconnect();

  console.log('Disconnected.');
};

inspectDistricts().catch(async (error) => {
  console.error('District inspection failed:', error);

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  process.exit(1);
});
