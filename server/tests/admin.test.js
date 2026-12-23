
import test from 'node:test';
import assert from 'node:assert/strict';

import Admin from '../src/models/Admin.js';
import { ROLES } from '../src/constants/roles.js';

const validAdmin = {
  name: 'System Administrator',
  email: 'admin@example.com',
  password: 'SecurePassword123!',
};

const assertValidationError = async (document, field) => {
  await assert.rejects(
    document.validate(),
    (error) => {
      assert.equal(error.name, 'ValidationError');
      assert.ok(error.errors[field]);
      return true;
    }
  );
};

test('Admin model', async (t) => {
  await t.test('should accept a valid account', async () => {
    const admin = new Admin(validAdmin);

    await admin.validate();
  });

  await t.test('should normalize email addresses', () => {
    const admin = new Admin({
      ...validAdmin,
      email: 'ADMIN@EXAMPLE.COM',
    });

    assert.equal(admin.email, 'admin@example.com');
  });

  await t.test('should require an account name', async () => {
    const admin = new Admin({
      email: validAdmin.email,
      password: validAdmin.password,
    });

    await assertValidationError(admin, 'name');
  });

  await t.test('should reject passwords shorter than 8 characters', async () => {
    const admin = new Admin({
      ...validAdmin,
      password: 'short',
    });

    await assertValidationError(admin, 'password');
  });

  await t.test('should reject invalid email addresses', async () => {
    const admin = new Admin({
      ...validAdmin,
      email: 'invalid-email',
    });

    await assertValidationError(admin, 'email');
  });

  await t.test('should default new accounts to HR Staff', () => {
    const admin = new Admin(validAdmin);

    assert.equal(admin.role, ROLES.HR_STAFF);
  });

  await t.test('should default new accounts to active', () => {
    const admin = new Admin(validAdmin);

    assert.equal(admin.isActive, true);
  });

  await t.test('should not select the password by default', () => {
    assert.equal(Admin.schema.path('password').options.select, false);
  });

  await t.test('should accept all four supported roles', async () => {
    for (const role of Object.values(ROLES)) {
      const admin = new Admin({
        ...validAdmin,
        role,
      });

      await admin.validate();
    }
  });

  await t.test('should reject unsupported roles', async () => {
    const admin = new Admin({
      ...validAdmin,
      role: 'employee',
    });

    await assertValidationError(admin, 'role');
  });
});
