import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import jwt from 'jsonwebtoken';

import app from '../src/app.js';
import Admin from '../src/models/Admin.js';
import { env } from '../src/config/env.js';
import { ROLES } from '../src/constants/roles.js';

const testAdmin = {
  _id: '507f1f77bcf86cd799439011',
  name: 'Test Administrator',
  email: 'admin@example.com',
  role: ROLES.SUPER_ADMIN,
  isActive: true,
  comparePassword: async () => true,
};

const createToken = (options = {}) =>
  jwt.sign(
    {
      sub: testAdmin._id,
      role: ROLES.SUPER_ADMIN,
    },
    env.jwtSecret,
    options
  );

test('Authentication and protected API routes', async (t) => {
  await t.test('should reject access to the admin profile without authentication', async () => {
    const response = await request(app).get('/api/auth/me');

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
  });

  await t.test('should reject profile updates without authentication', async () => {
    const response = await request(app)
      .patch('/api/auth/profile')
      .send({
        name: 'Updated Administrator',
        email: 'updated@example.com',
      });

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
  });

  await t.test('should reject password changes without authentication', async () => {
    const response = await request(app)
      .patch('/api/auth/password')
      .send({
        currentPassword: 'CurrentPassword123!',
        newPassword: 'NewPassword123!',
      });

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
  });

  await t.test('should reject access to categories without authentication', async () => {
    const response = await request(app).get('/api/categories');

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
  });

  await t.test('should reject category creation without authentication', async () => {
    const response = await request(app)
      .post('/api/categories')
      .send({
        name: 'Test Category',
        description: 'Test description',
      });

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
  });

  await t.test('should reject access to employees without authentication', async () => {
    const response = await request(app).get('/api/employees');

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
  });

  await t.test('should reject employee creation without authentication', async () => {
    const response = await request(app)
      .post('/api/employees')
      .send({
        firstName: 'Test',
        lastName: 'Employee',
      });

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
  });

  await t.test('should reject login requests with missing credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({});

    assert.equal(response.status, 400);
    assert.equal(response.body.success, false);
  });

  await t.test('should reject unknown administrators and incorrect passwords', async (t) => {
    t.mock.method(Admin, 'findOne', (query) => ({
      select: async () => {
        if (query.email === 'unknown@example.com') {
          return null;
        }

        return {
          ...testAdmin,
          comparePassword: async () => false,
        };
      },
    }));

    const unknownAdminResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'unknown@example.com',
        password: 'WrongPassword123',
      });

    assert.equal(unknownAdminResponse.status, 401);
    assert.equal(unknownAdminResponse.body.success, false);

    const incorrectPasswordResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: testAdmin.email,
        password: 'WrongPassword123',
      });

    assert.equal(incorrectPasswordResponse.status, 401);
    assert.equal(incorrectPasswordResponse.body.success, false);
  });

  await t.test('should authenticate an administrator and issue a secure cookie', async (t) => {
    t.mock.method(Admin, 'findOne', () => ({
      select: async () => testAdmin,
    }));

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: testAdmin.email,
        password: 'CorrectPassword123',
      });

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.data.admin.email, testAdmin.email);

    const cookies = response.headers['set-cookie'];

    assert.ok(cookies);
    assert.ok(cookies.some((cookie) => cookie.startsWith('token=')));

    const authCookie = cookies.find((cookie) =>
      cookie.startsWith('token=')
    );

    assert.match(authCookie, /HttpOnly/i);
    assert.match(authCookie, new RegExp(`SameSite=${env.cookieSameSite}`, 'i'));
    assert.match(authCookie, /Path=\//i);

    assert.equal(
      /;\s*Secure/i.test(authCookie),
      env.cookieSecure
    );

    const token = authCookie.split(';')[0].slice('token='.length);
    const decoded = jwt.verify(token, env.jwtSecret);

    assert.equal(decoded.sub, testAdmin._id);
    assert.equal(decoded.role, ROLES.SUPER_ADMIN);
  });

  await t.test('should reject an invalid JWT', async () => {
    const response = await request(app)
      .get('/api/auth/me')
      .set('Cookie', 'token=invalid-token');

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
  });

  await t.test('should reject an expired JWT', async () => {
    const expiredToken = createToken({ expiresIn: -1 });

    const response = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `token=${expiredToken}`);

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
  });

  await t.test('should reject inactive administrator accounts', async (t) => {
    t.mock.method(Admin, 'findById', async () => ({
      ...testAdmin,
      isActive: false,
    }));

    const token = createToken();

    const response = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `token=${token}`);

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
    assert.match(response.body.message, /unavailable/i);
  });

  await t.test('should clear the authentication cookie on logout', async () => {
    const response = await request(app).post('/api/auth/logout');

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);

    const cookies = response.headers['set-cookie'];

    assert.ok(cookies);

    const clearedCookie = cookies.find((cookie) =>
      cookie.startsWith('token=')
    );

    assert.ok(clearedCookie);
    assert.match(clearedCookie, /token=;/i);
    assert.match(clearedCookie, /Expires=/i);
    assert.match(clearedCookie, /HttpOnly/i);
  });

  await t.test('should update the authenticated administrator profile', async (t) => {
    const adminDocument = {
      ...testAdmin,
      save: async () => {},
    };

    t.mock.method(Admin, 'findById', async () => adminDocument);

    const response = await request(app)
      .patch('/api/auth/profile')
      .set('Cookie', `token=${createToken()}`)
      .send({
        name: 'Updated Administrator',
        email: 'UPDATED@example.com',
      });

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.data.admin.name, 'Updated Administrator');
    assert.equal(response.body.data.admin.email, 'updated@example.com');
    assert.equal('password' in response.body.data.admin, false);
  });

  await t.test('should reject an invalid profile email', async (t) => {
    const adminDocument = {
      ...testAdmin,
      save: async () => {
        assert.fail('The profile should not be saved with an invalid email.');
      },
    };

    t.mock.method(Admin, 'findById', async () => adminDocument);

    const response = await request(app)
      .patch('/api/auth/profile')
      .set('Cookie', `token=${createToken()}`)
      .send({ email: 'invalid-email' });

    assert.equal(response.status, 400);
    assert.equal(response.body.success, false);
  });

  await t.test('should reject profile updates with an invalid name', async (t) => {
    const adminDocument = {
      ...testAdmin,
      save: async () => {
        assert.fail('The profile should not be saved with an invalid name.');
      },
    };

    t.mock.method(Admin, 'findById', async () => adminDocument);

    const response = await request(app)
      .patch('/api/auth/profile')
      .set('Cookie', `token=${createToken()}`)
      .send({ name: 'A' });

    assert.equal(response.status, 400);
    assert.equal(response.body.success, false);
  });

  await t.test('should reject profile updates when the email already exists', async (t) => {
    const adminDocument = {
      ...testAdmin,
      save: async () => {
        const error = new Error('Duplicate email');
        error.code = 11000;
        throw error;
      },
    };

    t.mock.method(Admin, 'findById', async () => adminDocument);

    const response = await request(app)
      .patch('/api/auth/profile')
      .set('Cookie', `token=${createToken()}`)
      .send({ email: 'existing@example.com' });

    assert.equal(response.status, 409);
    assert.equal(response.body.success, false);
  });


  await t.test('should change the password with the correct current password', async (t) => {
    const adminDocument = {
      ...testAdmin,
      comparePassword: async (password) =>
        password === 'CurrentPassword123!',
      save: async function () {},
    };

    let findByIdCalls = 0;

    t.mock.method(Admin, 'findById', () => {
      findByIdCalls += 1;

      if (findByIdCalls === 1) {
        return Promise.resolve(testAdmin);
      }

      return {
        select: async () => adminDocument,
      };
    });

    const response = await request(app)
      .patch('/api/auth/password')
      .set('Cookie', `token=${createToken()}`)
      .send({
        currentPassword: 'CurrentPassword123!',
        newPassword: 'NewPassword123!',
      });

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(adminDocument.password, 'NewPassword123!');
  });

  await t.test('should reject an incorrect current password', async (t) => {
    const adminDocument = {
      ...testAdmin,
      comparePassword: async () => false,
      save: async () => {
        assert.fail('The password should not be changed.');
      },
    };

    let findByIdCalls = 0;

    t.mock.method(Admin, 'findById', () => {
      findByIdCalls += 1;

      if (findByIdCalls === 1) {
        return Promise.resolve(testAdmin);
      }

      return {
        select: async () => adminDocument,
      };
    });

    const response = await request(app)
      .patch('/api/auth/password')
      .set('Cookie', `token=${createToken()}`)
      .send({
        currentPassword: 'WrongPassword123!',
        newPassword: 'NewPassword123!',
      });

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
  });

  await t.test('should reject a new password that is too short', async (t) => {
    t.mock.method(Admin, 'findById', async () => testAdmin);

    const response = await request(app)
      .patch('/api/auth/password')
      .set('Cookie', `token=${createToken()}`)
      .send({
        currentPassword: 'CurrentPassword123!',
        newPassword: 'short',
      });

    assert.equal(response.status, 400);
    assert.equal(response.body.success, false);
  });

  await t.test('should reject password changes when required fields are missing', async (t) => {
    t.mock.method(Admin, 'findById', async () => testAdmin);

    const response = await request(app)
      .patch('/api/auth/password')
      .set('Cookie', `token=${createToken()}`)
      .send({
        currentPassword: 'CurrentPassword123!',
      });

    assert.equal(response.status, 400);
    assert.equal(response.body.success, false);
  });

});
