import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import jwt from "jsonwebtoken";

import app from "../src/app.js";
import Admin from "../src/models/Admin.js";
import { env } from "../src/config/env.js";
import { ROLES } from "../src/constants/roles.js";

const ADMIN_ID = "507f1f77bcf86cd799439011";
const TARGET_ID = "507f1f77bcf86cd799439012";

const createToken = () => jwt.sign({ sub: ADMIN_ID }, env.jwtSecret);

const authenticateAs = (t, role = ROLES.SUPER_ADMIN) => {
  t.mock.method(Admin, "findById", async (id) => {
    if (id.toString() === ADMIN_ID) {
      return {
        _id: ADMIN_ID,
        name: "Test Administrator",
        email: "admin@example.com",
        role,
        isActive: true,
      };
    }

    return null;
  });

  return `token=${createToken()}`;
};

const createUserDocument = (overrides = {}) => {
  const user = {
    _id: TARGET_ID,
    name: "Test User",
    email: "user@example.com",
    password: "hashed-password",
    role: ROLES.HR_STAFF,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),

    save: async () => {},

    toObject() {
      return {
        _id: this._id,
        name: this.name,
        email: this.email,
        password: this.password,
        role: this.role,
        isActive: this.isActive,
        createdAt: this.createdAt,
        updatedAt: this.updatedAt,
      };
    },

    ...overrides,
  };

  return user;
};

test("User Management API", async (t) => {
  await t.test(
    "should reject user management without authentication",
    async () => {
      const response = await request(app).get("/api/users");

      assert.equal(response.status, 401);
      assert.equal(response.body.success, false);
    },
  );

  await t.test(
    "should prevent HR Manager from accessing user accounts",
    async (t) => {
      const cookie = authenticateAs(t, ROLES.HR_MANAGER);

      const response = await request(app)
        .get("/api/users")
        .set("Cookie", cookie);

      assert.equal(response.status, 403);
      assert.equal(response.body.success, false);
    },
  );

  await t.test(
    "should prevent HR Staff from creating user accounts",
    async (t) => {
      const cookie = authenticateAs(t, ROLES.HR_STAFF);

      const response = await request(app)
        .post("/api/users")
        .set("Cookie", cookie)
        .send({
          name: "New User",
          email: "new@example.com",
          password: "Password123!",
        });

      assert.equal(response.status, 403);
      assert.equal(response.body.success, false);
    },
  );

  await t.test(
    "should prevent Viewer from managing user accounts",
    async (t) => {
      const cookie = authenticateAs(t, ROLES.VIEWER);

      const response = await request(app)
        .get("/api/users")
        .set("Cookie", cookie);

      assert.equal(response.status, 403);
      assert.equal(response.body.success, false);
    },
  );

  await t.test(
    "should create a user without exposing the password",
    async (t) => {
      const cookie = authenticateAs(t);

      t.mock.method(Admin.prototype, "save", async () => {});

      const response = await request(app)
        .post("/api/users")
        .set("Cookie", cookie)
        .send({
          name: "New HR Staff",
          email: "newstaff@example.com",
          password: "Password123!",
          role: ROLES.HR_STAFF,
        });

      assert.equal(response.status, 201);
      assert.equal(response.body.success, true);
      assert.equal(response.body.data.name, "New HR Staff");
      assert.equal(response.body.data.email, "newstaff@example.com");
      assert.equal(response.body.data.role, ROLES.HR_STAFF);
      assert.equal(response.body.data.isActive, true);
      assert.equal("password" in response.body.data, false);
    },
  );

  await t.test("should reject invalid user creation data", async (t) => {
    const cookie = authenticateAs(t);

    const response = await request(app)
      .post("/api/users")
      .set("Cookie", cookie)
      .send({
        name: "A",
        email: "invalid-email",
        password: "123",
      });

    assert.equal(response.status, 400);
    assert.equal(response.body.success, false);
  });

  await t.test("should reject unsupported user roles", async (t) => {
    const cookie = authenticateAs(t);

    const response = await request(app)
      .post("/api/users")
      .set("Cookie", cookie)
      .send({
        name: "New User",
        email: "newuser@example.com",
        password: "Password123!",
        role: "employee",
      });

    assert.equal(response.status, 400);
    assert.equal(response.body.success, false);
  });

  await t.test(
    "should prevent password hashes from appearing in user details",
    async (t) => {
      const cookie = authenticateAs(t);

      const user = createUserDocument();

      t.mock.method(Admin, "findById", (id) => {
        if (id.toString() === ADMIN_ID) {
          return Promise.resolve({
            _id: ADMIN_ID,
            name: "Test Administrator",
            email: "admin@example.com",
            role: ROLES.SUPER_ADMIN,
            isActive: true,
          });
        }

        return {
          select: async () => user,
        };
      });

      const response = await request(app)
        .get(`/api/users/${TARGET_ID}`)
        .set("Cookie", cookie);

      assert.equal(response.status, 200);
      assert.equal(response.body.success, true);
      assert.equal("password" in response.body.data, false);
    },
  );

  await t.test(
    "should prevent Super Admin from deactivating their own account",
    async (t) => {
      const cookie = authenticateAs(t);

      const response = await request(app)
        .delete(`/api/users/${ADMIN_ID}`)
        .set("Cookie", cookie);

      assert.equal(response.status, 403);
      assert.equal(response.body.success, false);
    },
  );

  await t.test(
    "should prevent deactivation of the last active Super Admin",
    async (t) => {
      const cookie = authenticateAs(t);

      const target = createUserDocument({
        role: ROLES.SUPER_ADMIN,
      });

      t.mock.method(Admin, "findById", async (id) => {
        if (id.toString() === ADMIN_ID) {
          return {
            _id: ADMIN_ID,
            name: "Test Administrator",
            email: "admin@example.com",
            role: ROLES.SUPER_ADMIN,
            isActive: true,
          };
        }

        return target;
      });

      t.mock.method(Admin, "countDocuments", async () => 1);

      const response = await request(app)
        .delete(`/api/users/${TARGET_ID}`)
        .set("Cookie", cookie);

      assert.equal(response.status, 409);
      assert.equal(response.body.success, false);
      assert.equal(target.isActive, true);
    },
  );

  await t.test(
    "should prevent demotion of the last active Super Admin",
    async (t) => {
      const cookie = authenticateAs(t);

      const target = createUserDocument({
        role: ROLES.SUPER_ADMIN,
      });

      t.mock.method(Admin, "findById", async (id) => {
        if (id.toString() === ADMIN_ID) {
          return {
            _id: ADMIN_ID,
            name: "Test Administrator",
            email: "admin@example.com",
            role: ROLES.SUPER_ADMIN,
            isActive: true,
          };
        }

        return target;
      });

      t.mock.method(Admin, "countDocuments", async () => 1);

      const response = await request(app)
        .put(`/api/users/${TARGET_ID}`)
        .set("Cookie", cookie)
        .send({ role: ROLES.HR_MANAGER });

      assert.equal(response.status, 409);
      assert.equal(response.body.success, false);
      assert.equal(target.role, ROLES.SUPER_ADMIN);
    },
  );

  await t.test(
    "should deactivate an ordinary user without deleting the account",
    async (t) => {
      const cookie = authenticateAs(t);

      const target = createUserDocument();
      let saveCalled = false;

      target.save = async () => {
        saveCalled = true;
      };

      t.mock.method(Admin, "findById", async (id) => {
        if (id.toString() === ADMIN_ID) {
          return {
            _id: ADMIN_ID,
            name: "Test Administrator",
            email: "admin@example.com",
            role: ROLES.SUPER_ADMIN,
            isActive: true,
          };
        }

        return target;
      });

      const response = await request(app)
        .delete(`/api/users/${TARGET_ID}`)
        .set("Cookie", cookie);

      assert.equal(response.status, 200);
      assert.equal(response.body.success, true);
      assert.equal(target.isActive, false);
      assert.equal(saveCalled, true);
      assert.equal("password" in response.body.data, false);
    },
  );

  await t.test("should reactivate an inactive account", async (t) => {
    const cookie = authenticateAs(t);

    const target = createUserDocument({
      isActive: false,
    });

    t.mock.method(Admin, "findById", async (id) => {
      if (id.toString() === ADMIN_ID) {
        return {
          _id: ADMIN_ID,
          name: "Test Administrator",
          email: "admin@example.com",
          role: ROLES.SUPER_ADMIN,
          isActive: true,
        };
      }

      return target;
    });

    const response = await request(app)
      .patch(`/api/users/${TARGET_ID}/activate`)
      .set("Cookie", cookie);

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(target.isActive, true);
  });

  await t.test(
    "should list users without exposing password hashes",
    async (t) => {
      const cookie = authenticateAs(t);

      const users = [
        createUserDocument(),
        createUserDocument({
          _id: "507f1f77bcf86cd799439013",
          name: "Another User",
          email: "another@example.com",
        }),
      ];

      t.mock.method(Admin, "find", () => ({
        select() {
          return this;
        },
        sort() {
          return this;
        },
        skip() {
          return this;
        },
        limit: async () => users,
      }));

      t.mock.method(Admin, "countDocuments", async () => 2);

      const response = await request(app)
        .get("/api/users")
        .set("Cookie", cookie);

      assert.equal(response.status, 200);
      assert.equal(response.body.success, true);
      assert.equal(response.body.totalUsers, 2);
      assert.equal(response.body.data.length, 2);

      for (const user of response.body.data) {
        assert.equal("password" in user, false);
      }
    },
  );

  await t.test("should update an existing user account", async (t) => {
    const cookie = authenticateAs(t);

    const target = createUserDocument();

    t.mock.method(Admin, "findById", async (id) => {
      if (id.toString() === ADMIN_ID) {
        return {
          _id: ADMIN_ID,
          name: "Test Administrator",
          email: "admin@example.com",
          role: ROLES.SUPER_ADMIN,
          isActive: true,
        };
      }

      return target;
    });

    const response = await request(app)
      .put(`/api/users/${TARGET_ID}`)
      .set("Cookie", cookie)
      .send({
        name: "Updated User",
        role: ROLES.HR_MANAGER,
      });

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.data.name, "Updated User");
    assert.equal(response.body.data.role, ROLES.HR_MANAGER);
    assert.equal("password" in response.body.data, false);
  });

  await t.test(
    "should prevent Super Admin from demoting their own account",
    async (t) => {
      const cookie = authenticateAs(t);

      const admin = createUserDocument({
        _id: ADMIN_ID,
        role: ROLES.SUPER_ADMIN,
      });

      t.mock.method(Admin, "findById", async () => admin);

      const response = await request(app)
        .put(`/api/users/${ADMIN_ID}`)
        .set("Cookie", cookie)
        .send({
          role: ROLES.HR_MANAGER,
        });

      assert.equal(response.status, 403);
      assert.equal(response.body.success, false);
      assert.equal(admin.role, ROLES.SUPER_ADMIN);
    },
  );

  await t.test("should reject duplicate email addresses", async (t) => {
    const cookie = authenticateAs(t);

    const target = createUserDocument();

    target.save = async () => {
      const error = new Error("Duplicate email address.");
      error.code = 11000;
      throw error;
    };

    t.mock.method(Admin, "findById", async (id) => {
      if (id.toString() === ADMIN_ID) {
        return {
          _id: ADMIN_ID,
          name: "Test Administrator",
          email: "admin@example.com",
          role: ROLES.SUPER_ADMIN,
          isActive: true,
        };
      }

      return target;
    });

    const response = await request(app)
      .put(`/api/users/${TARGET_ID}`)
      .set("Cookie", cookie)
      .send({
        email: "existing@example.com",
      });

    assert.equal(response.status, 409);
    assert.equal(response.body.success, false);
  });

  await t.test("should reject invalid user IDs", async (t) => {
    const cookie = authenticateAs(t);

    const response = await request(app)
      .get("/api/users/invalid-id")
      .set("Cookie", cookie);

    assert.equal(response.status, 400);
    assert.equal(response.body.success, false);
  });
});
