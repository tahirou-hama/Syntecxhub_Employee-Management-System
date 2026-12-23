
import mongoose from 'mongoose';

import { env, validateEnvironment } from '../config/env.js';
import Admin from '../models/Admin.js';
import { ROLES } from '../constants/roles.js';

const migrateAdminRoles = async () => {
  try {
    validateEnvironment();

    await mongoose.connect(env.mongodbUri);

    // Use the native collection because legacy "admin" is no longer
    // an allowed value in the updated Mongoose schema.
    const legacyCount = await Admin.collection.countDocuments({
      role: 'admin',
    });

    console.log(`Legacy admin accounts found: ${legacyCount}`);

    if (legacyCount === 0) {
      console.log('No legacy roles need migration.');
      return;
    }

    if (process.env.CONFIRM_RBAC_MIGRATION !== 'true') {
      console.log('Migration was not executed.');
      console.log(
        'Review the account count, then explicitly confirm the migration.'
      );
      return;
    }

    const result = await Admin.collection.updateMany(
      { role: 'admin' },
      { $set: { role: ROLES.SUPER_ADMIN } }
    );

    console.log('Role migration completed.');
    console.log(`Matched accounts: ${result.matchedCount}`);
    console.log(`Updated accounts: ${result.modifiedCount}`);
  } catch (error) {
    console.error(`Role migration failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

migrateAdminRoles();
