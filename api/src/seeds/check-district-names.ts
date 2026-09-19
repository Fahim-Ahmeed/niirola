import 'dotenv/config';

import mongoose from 'mongoose';

import { District } from '../models/district.model';
import { Division } from '../models/division.model';

const run = async (): Promise<void> => {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error('MONGODB_URI is not configured.');
    }

    await mongoose.connect(mongoUri);

    const divisions = await Division.find({
      isActive: true,
    })
      .select('name code')
      .sort({ name: 1 })
      .lean();

    const districts = await District.find({
      isActive: true,
    })
      .select('name code division')
      .populate('division', 'name code')
      .sort({ name: 1 })
      .lean();

    console.log('');
    console.log(`Active divisions: ${divisions.length}`);
    console.log(`Active districts: ${districts.length}`);

    console.log('');
    console.log('Districts:');
    console.log('----------------------------------------');

    for (const district of districts) {
      const division = district.division as {
        name?: string;
        code?: string;
      } | null;

      console.log(`${district.name} | ${district.code} | ${division?.name ?? 'UNKNOWN DIVISION'}`);
    }

    console.log('----------------------------------------');

    await mongoose.disconnect();
  } catch (error) {
    console.error('District check failed:', error);

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }

    process.exit(1);
  }
};

void run();
