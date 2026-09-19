import 'dotenv/config';
import mongoose from 'mongoose';

import { Address } from '../models';

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);

    const addresses = await Address.find({})
      .select(
        [
          '_id',
          'user',
          'division',
          'divisionName',
          'district',
          'districtName',
          'upazila',
          'upazilaName',
          'parentLocation',
          'parentLocationType',
          'parentLocationName',
          'area',
          'areaName',
          'addressLine',
          'isDefault',
        ].join(' '),
      )
      .lean();

    console.log('\nAddress audit:\n');
    console.log(`Total addresses: ${addresses.length}\n`);

    for (const [index, address] of addresses.entries()) {
      console.log(`Address ${index + 1}`);
      console.log(`  ID                : ${address._id}`);
      console.log(`  division          : ${address.division ?? 'MISSING'}`);
      console.log(`  divisionName      : ${address.divisionName ?? 'MISSING'}`);
      console.log(`  district          : ${address.district ?? 'MISSING'}`);
      console.log(`  districtName      : ${address.districtName ?? 'MISSING'}`);
      console.log(`  upazila           : ${address.upazila ?? 'MISSING'}`);
      console.log(`  upazilaName       : ${address.upazilaName ?? 'MISSING'}`);
      console.log(`  parentLocation    : ${address.parentLocation ?? 'MISSING'}`);
      console.log(`  parentLocationType: ${address.parentLocationType ?? 'MISSING'}`);
      console.log(`  parentLocationName: ${address.parentLocationName ?? 'MISSING'}`);
      console.log(`  area              : ${address.area ?? 'MISSING'}`);
      console.log(`  areaName          : ${address.areaName ?? 'MISSING'}`);
      console.log(`  addressLine       : ${address.addressLine ?? 'MISSING'}`);
      console.log(`  isDefault         : ${address.isDefault ?? 'MISSING'}`);
      console.log('');
    }
  } catch (error) {
    console.error('\nFailed to audit address state:\n');
    console.error(error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
