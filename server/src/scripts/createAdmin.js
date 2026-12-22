import mongoose from 'mongoose';

import { env, validateEnvironment } from '../config/env.js';
import Admin from '../models/Admin.js';
import { ROLES } from '../constants/roles.js';

const createAdmin = async () => {
  try {
    validateEnvironment();

    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error(
        'Please provide ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD environment variables.'
      );
    }

    await mongoose.connect(env.mongodbUri);

    const normalizedEmail = ADMIN_EMAIL.trim().toLowerCase();

    const existingAdmin = await Admin.findOne({
      email: normalizedEmail,
    });

    if (existingAdmin) {
      console.log(`An account already exists for ${normalizedEmail}.`);
      return;
    }

    const admin = await Admin.create({
      name: ADMIN_NAME,
      email: normalizedEmail,
      password: ADMIN_PASSWORD,
      role: ROLES.SUPER_ADMIN,
    });

    console.log('Super Admin account created successfully.');
    console.log(`Name: ${admin.name}`);
    console.log(`Email: ${admin.email}`);
    console.log(`Role: ${admin.role}`);
  } catch (error) {
    console.error(`Super Admin creation failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

createAdmin();
