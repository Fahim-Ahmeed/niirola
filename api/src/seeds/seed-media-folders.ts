import 'dotenv/config';
import mongoose from 'mongoose';

import { seedSystemMediaFolders } from '../seeds/media-folder.seed';

const seedMediaFolders = async () => {
  const { MONGODB_URI } = process.env;

  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is required');
  }

  await mongoose.connect(MONGODB_URI);

  const folders = await seedSystemMediaFolders();

  console.log(`Media folder seed completed. ${folders.length} active system folders ready.`);
};

seedMediaFolders()
  .catch((error) => {
    console.error('MEDIA FOLDER SEED FAILED:', error);
    process.exit(1);
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
