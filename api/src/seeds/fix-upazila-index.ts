import 'dotenv/config';

import mongoose from 'mongoose';

const run = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error('MONGODB_URI is not configured.');
    }

    await mongoose.connect(mongoUri);

    console.log('Connected to MongoDB.');

    const collection = mongoose.connection.collection('upazilas');

    console.log('Dropping old unique index...');

    try {
      await collection.dropIndex('district_1_name_1');

      console.log('Dropped: district_1_name_1');
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      if (message.includes('index not found')) {
        console.log('Old index does not exist. Skipping.');
      } else {
        throw error;
      }
    }

    console.log('Creating new unique index...');

    await collection.createIndex(
      {
        district: 1,
        type: 1,
        name: 1,
      },
      {
        unique: true,
        name: 'district_1_type_1_name_1',
      },
    );

    console.log('Created: district_1_type_1_name_1');

    console.log('');
    console.log('Upazila index migration completed.');

    const indexes = await collection.indexes();

    console.log('');
    console.log('Current indexes:');

    for (const index of indexes) {
      console.log({
        name: index.name,
        key: index.key,
        unique: index.unique ?? false,
      });
    }

    await mongoose.disconnect();

    console.log('Disconnected from MongoDB.');

    process.exit(0);
  } catch (error) {
    console.error('Upazila index migration failed:', error);

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }

    process.exit(1);
  }
};

void run();
