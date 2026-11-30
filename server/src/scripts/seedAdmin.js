// Provisioning script for the NabhaCare testAdmin account.
// Usage: node server/src/scripts/seedAdmin.js (or npm run seed:admin from server/)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, '../../.env'),
});

const [{ default: connectDB }, { default: User }] = await Promise.all([
  import('../config/db.js'),
  import('../models/User.js'),
]);

const SALT_ROUNDS = 12;
const ADMIN_EMAIL = 'testadmin@nabhacare.local';
const ADMIN_NAME = 'testAdmin';
const ADMIN_PHONE = '9999999999';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';

const seedAdmin = async () => {
  await connectDB();

  try {
    const existing = await User.findOne({
      email: ADMIN_EMAIL,
      authProvider: 'LOCAL',
    });

    if (existing) {
      if (existing.role !== 'ADMIN') {
        console.error(
          `Cannot provision admin: ${ADMIN_EMAIL} already exists with role ${existing.role}.`
        );
        process.exitCode = 1;
        return;
      }

      console.log(`Admin account already exists (${ADMIN_EMAIL}), id: ${existing._id.toString()}`);
      return;
    }

    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, SALT_ROUNDS);

    const adminUser = await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      phone: ADMIN_PHONE,
      passwordHash,
      role: 'ADMIN',
      authProvider: 'LOCAL',
      isActive: true,
      isProfileComplete: true,
    });

    console.log(`Admin account created (${ADMIN_EMAIL}), id: ${adminUser._id.toString()}`);
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin().catch((err) => {
  console.error('Admin provisioning failed:', err.message);
  process.exit(1);
});
