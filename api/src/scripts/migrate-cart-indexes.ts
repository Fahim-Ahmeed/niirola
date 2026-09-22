import mongoose from 'mongoose';

import { env } from '../config/env';

const migrateCartIndexes = async () => {
  try {
    await mongoose.connect(env.mongodbUri);

    console.log('MongoDB connected successfully');

    const db = mongoose.connection.db;

    if (!db) {
      throw new Error('MongoDB database connection is not available');
    }

    const cartsCollection = db.collection('carts');

    console.log('\n========== CURRENT CART INDEXES ==========');
    console.dir(await cartsCollection.indexes(), { depth: null });
    console.log('==========================================\n');

    // Remove old indexes created by the previous Cart schema.
    try {
      await cartsCollection.dropIndex('user_1');
      console.log('✓ Dropped old index: user_1');
    } catch {
      console.log('• Old index user_1 not found');
    }

    try {
      await cartsCollection.dropIndex('guestId_1');
      console.log('✓ Dropped old index: guestId_1');
    } catch {
      console.log('• Old index guestId_1 not found');
    }

    // Create the new user cart unique partial index.
    await cartsCollection.createIndex(
      { user: 1 },
      {
        name: 'user_1',
        unique: true,
        partialFilterExpression: {
          user: { $exists: true },
        },
      },
    );

    console.log('✓ Created partial unique index: user_1');

    // Create the guest cart unique partial index.
    await cartsCollection.createIndex(
      { guestId: 1 },
      {
        name: 'guestId_1',
        unique: true,
        partialFilterExpression: {
          guestId: { $exists: true },
        },
      },
    );

    console.log('✓ Created partial unique index: guestId_1');

    console.log('\n========== FINAL CART INDEXES ==========');
    console.dir(await cartsCollection.indexes(), { depth: null });
    console.log('========================================\n');

    console.log('Cart indexes migration completed successfully.');
  } catch (error) {
    console.error('Cart indexes migration failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

void migrateCartIndexes();
