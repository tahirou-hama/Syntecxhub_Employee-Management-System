
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

import { ROLES } from '../constants/roles.js';

const SALT_ROUNDS = 12;

const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Admin name is required.'],
      trim: true,
      minlength: [2, 'Admin name must contain at least 2 characters.'],
      maxlength: [80, 'Admin name cannot exceed 80 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required.'],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [254, 'Email address is too long.'],
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address.',
      ],
    },
    password: {
      type: String,
      required: [true, 'Password is required.'],
      minlength: [8, 'Password must contain at least 8 characters.'],
      maxlength: [72, 'Password cannot exceed 72 characters.'],
      select: false,
      validate: {
        validator: (value) =>
          Buffer.byteLength(value || '', 'utf8') <= 72,
        message: 'Password cannot exceed 72 bytes.',
      },
    },
    role: {
      type: String,
      enum: {
        values: Object.values(ROLES),
        message: 'Invalid user role.',
      },
      default: ROLES.HR_STAFF,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Hash the password before saving a new account or changing its password.
adminSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }

  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
});

// Compare a login password against the stored hash.
adminSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const Admin = mongoose.model('Admin', adminSchema);

export default Admin;
