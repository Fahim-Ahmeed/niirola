import 'dotenv/config';
import mongoose from 'mongoose';
import { Address } from '../models';

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);

    const total = await Address.countDocuments();

    const legacy = await Address.countDocuments({
      upazila: { $exists: true },
    });

    const canonical = await Address.countDocuments({
      parentLocation: { $exists: true },
    });

    console.log('\nAddress database state:\n');

    console.log(`Total addresses     : ${total}`);
    console.log(`Legacy upazila      : ${legacy}`);
    console.log(`Canonical parent    : ${canonical}`);

    console.log('\nMigration status:\n');

    if (total === 0) {
      console.log('✓ No addresses found.');
      console.log('→ Migration is not required.');
    } else if (legacy > 0 && canonical === 0) {
      console.log('⚠ Legacy addresses found.');
      console.log('→ Migration is required.');
    } else if (canonical > 0 && legacy === 0) {
      console.log('✓ Addresses are using canonical structure.');
      console.log('→ Migration is not required.');
    } else if (legacy > 0 && canonical > 0) {
      console.log('⚠ Mixed address structure detected.');
      console.log('→ Careful migration/state audit is required.');
    }

    console.log('');
  } catch (error) {
    console.error('\nFailed to check address state:\n');
    console.error(error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
