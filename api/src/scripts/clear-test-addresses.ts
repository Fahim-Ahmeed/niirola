import 'dotenv/config';
import mongoose from 'mongoose';

import { Address } from '../models';

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);

    const total = await Address.countDocuments();

    console.log('\nAddress cleanup:\n');
    console.log(`Existing addresses: ${total}`);

    if (total === 0) {
      console.log('✓ No addresses found.');
      return;
    }

    const result = await Address.deleteMany({});

    console.log(`✓ Deleted addresses: ${result.deletedCount}`);
    console.log('✓ Address collection cleaned successfully.\n');
  } catch (error) {
    console.error('\nFailed to clear addresses:\n');
    console.error(error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
