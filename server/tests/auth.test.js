import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import jwt from 'jsonwebtoken';

import app from '../src/app.js';
import Admin from '../src/models/Admin.js';
import { env } from '../src/config/env.js';

const testAdmin = {
  _id: '507f1f77bcf86cd799439011',
  name: 'Test Administrator',
  email: 'admin@example.com',
  role: 'admin',
  isActive: true,
  comparePassword: async () => true,
};

const createToken = (options = {}) =>
  jwt.sign(
    {
      sub: testAdmin._id,
      role: 'admin',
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
    assert.equal(decoded.role, 'admin');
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
});
