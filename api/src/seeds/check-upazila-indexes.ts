import 'dotenv/config';

import mongoose from 'mongoose';

const mongoUri = process.env.MONGODB_URI;

console.log('Starting index inspection...');

if (!mongoUri) {
  throw new Error('MONGODB_URI is not configured.');
}

const inspectIndexes = async () => {
  console.log('Connecting to MongoDB...');

  await mongoose.connect(mongoUri);

  console.log('Connected.');

  const collection = mongoose.connection.collection('upazilas');

  const indexes = await collection.indexes();

  console.log('');
  console.log('==============================');
  console.log('UPAZILA INDEXES');
  console.log('==============================');

  for (const index of indexes) {
    console.log(
      JSON.stringify(
        {
          name: index.name,
          key: index.key,
          unique: index.unique ?? false,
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

inspectIndexes().catch(async (error) => {
  console.error('Index inspection failed:', error);

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  process.exit(1);
});
