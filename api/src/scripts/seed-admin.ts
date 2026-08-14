import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

import User from '../models/user.model';

const SALT_ROUNDS = 12;

const seedAdmin = async () => {
  const { MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!MONGODB_URI || !ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD are required');
  }

  await mongoose.connect(MONGODB_URI);

  const email = ADMIN_EMAIL.trim().toLowerCase();

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    if (existingUser.role === 'admin') {
      console.log('Admin already exists. Nothing to do.');
      return;
    }

    throw new Error('A user already exists with this email and is not an admin.');
  }

  const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, SALT_ROUNDS);

  await User.create({
    name: ADMIN_NAME.trim(),
    email,
    password: hashedPassword,
    authProvider: 'local',
    role: 'admin',
    isEmailVerified: true,
    isActive: true,
  });

  console.log('Initial admin created successfully.');
};

seedAdmin()
  .catch((error) => {
    console.error('ADMIN SEED FAILED:', error);
    process.exit(1);
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
