import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

import app from '../src/app.js';

describe('Health API', () => {
  it('should return API health information', async () => {
    const response = await request(app).get('/api/health');

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(
      response.body.message,
      'Employee Management System API is running.'
    );
    assert.ok(response.body.timestamp);
  });

  it('should return 404 for an unknown route', async () => {
    const response = await request(app).get('/api/unknown');

    assert.equal(response.status, 404);
    assert.equal(response.body.success, false);
    assert.match(response.body.message, /Route not found/);
  });
});
