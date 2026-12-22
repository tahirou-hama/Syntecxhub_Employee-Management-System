import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import jwt from "jsonwebtoken";

import app from "../src/app.js";
import Admin from "../src/models/Admin.js";
import Employee from "../src/models/Employee.js";
import Category from "../src/models/Category.js";

import { env } from "../src/config/env.js";
import {
  ROLES,
  PERMISSIONS,
  ROLE_PERMISSIONS,
  hasPermission,
} from "../src/constants/roles.js";

const TEST_ADMIN_ID = "507f1f77bcf86cd799439011";
const TEST_RECORD_ID = "507f1f77bcf86cd799439012";

const createToken = () => jwt.sign({ sub: TEST_ADMIN_ID }, env.jwtSecret);

const authenticateAs = (t, role) => {
  t.mock.method(Admin, "findById", async () => ({
    _id: TEST_ADMIN_ID,
    name: "RBAC Test User",
    email: "rbac@example.com",
    role,
    isActive: true,
  }));

  return `token=${createToken()}`;
};

const mockReadOperations = (t) => {
  t.mock.method(Employee, "find", () => ({
    populate() {
      return this;
    },
    sort() {
      return this;
    },
    skip() {
      return this;
    },
    limit: async () => [],
  }));

  t.mock.method(Employee, "countDocuments", async () => 0);

  t.mock.method(Category, "find", () => ({
    sort: async () => [],
  }));
};

test("Role-based access control", async (t) => {
  await t.test(
    "all four roles should have read access to employees and categories",
    async (t) => {
      const roles = Object.values(ROLES);

      for (const role of roles) {
        await t.test(`${role} can read employees and categories`, async (t) => {
          const cookie = authenticateAs(t, role);

          mockReadOperations(t);

          const employeeResponse = await request(app)
            .get("/api/employees")
            .set("Cookie", cookie);

          assert.equal(employeeResponse.status, 200);
          assert.equal(employeeResponse.body.success, true);

          const categoryResponse = await request(app)
            .get("/api/categories")
            .set("Cookie", cookie);

          assert.equal(categoryResponse.status, 200);
          assert.equal(categoryResponse.body.success, true);
        });
      }

      await t.test(
        "HR Manager should be able to create employees",
        async (t) => {
          authenticateAs(t, ROLES.HR_MANAGER);

          t.mock.method(Category, "exists", async () => true);

          t.mock.method(Employee, "create", async (data) => ({
            ...data,
            populate: async () => {},
          }));

          const response = await request(app)
            .post("/api/employees")
            .set("Cookie", `token=${createToken()}`)
            .send({
              firstName: "John",
              lastName: "Doe",
              email: "john.doe@example.com",
              position: "Developer",
              salary: 3000,
              category: TEST_RECORD_ID,
            });

          assert.equal(response.status, 201);
          assert.equal(response.body.success, true);
          assert.equal(response.body.message, "Employee created successfully.");
        },
      );

      await t.test("HR Staff should be able to create employees", async (t) => {
        authenticateAs(t, ROLES.HR_STAFF);

        t.mock.method(Category, "exists", async () => true);

        t.mock.method(Employee, "create", async (data) => ({
          ...data,
          populate: async () => {},
        }));

        const response = await request(app)
          .post("/api/employees")
          .set("Cookie", `token=${createToken()}`)
          .send({
            firstName: "Jane",
            lastName: "Doe",
            email: "jane.doe@example.com",
            position: "Accountant",
            salary: 2500,
            category: TEST_RECORD_ID,
          });

        assert.equal(response.status, 201);
        assert.equal(response.body.success, true);
      });

      await t.test(
        "HR Manager should be able to update employees",
        async (t) => {
          authenticateAs(t, ROLES.HR_MANAGER);

          const employee = {
            firstName: "John",
            save: async () => {},
            populate: async () => {},
          };

          t.mock.method(Employee, "findById", async () => employee);

          const response = await request(app)
            .put(`/api/employees/${TEST_RECORD_ID}`)
            .set("Cookie", `token=${createToken()}`)
            .send({ firstName: "Updated" });

          assert.equal(response.status, 200);
          assert.equal(response.body.success, true);
          assert.equal(response.body.message, "Employee updated successfully.");
        },
      );

      await t.test("HR Staff should be able to update employees", async (t) => {
        authenticateAs(t, ROLES.HR_STAFF);

        const employee = {
          firstName: "John",
          save: async () => {},
          populate: async () => {},
        };

        t.mock.method(Employee, "findById", async () => employee);

        const response = await request(app)
          .put(`/api/employees/${TEST_RECORD_ID}`)
          .set("Cookie", `token=${createToken()}`)
          .send({ firstName: "Updated" });

        assert.equal(response.status, 200);
        assert.equal(response.body.success, true);
      });

      await t.test(
        "HR Manager should be able to delete employees",
        async (t) => {
          authenticateAs(t, ROLES.HR_MANAGER);

          const employee = {
            deleteOne: async () => {},
          };

          t.mock.method(Employee, "findById", async () => employee);

          const response = await request(app)
            .delete(`/api/employees/${TEST_RECORD_ID}`)
            .set("Cookie", `token=${createToken()}`);

          assert.equal(response.status, 200);
          assert.equal(response.body.success, true);
        },
      );

      await t.test(
        "HR Manager should be able to create categories",
        async (t) => {
          authenticateAs(t, ROLES.HR_MANAGER);

          t.mock.method(Category, "findOne", () => ({
            collation: async () => null,
          }));

          t.mock.method(Category, "create", async (data) => data);

          const response = await request(app)
            .post("/api/categories")
            .set("Cookie", `token=${createToken()}`)
            .send({
              name: "Human Resources",
              description: "Human resources department",
            });

          assert.equal(response.status, 201);
          assert.equal(response.body.success, true);
        },
      );

      await t.test(
        "HR Manager should be able to update categories",
        async (t) => {
          authenticateAs(t, ROLES.HR_MANAGER);

          const category = {
            name: "Old Category",
            description: "",
            save: async () => {},
          };

          t.mock.method(Category, "findById", async () => category);

          const response = await request(app)
            .put(`/api/categories/${TEST_RECORD_ID}`)
            .set("Cookie", `token=${createToken()}`)
            .send({ name: "Updated Category" });

          assert.equal(response.status, 200);
          assert.equal(response.body.success, true);
          assert.equal(response.body.message, "Category updated successfully.");
        },
      );

      await t.test(
        "HR Manager should be able to delete unused categories",
        async (t) => {
          authenticateAs(t, ROLES.HR_MANAGER);

          const category = {
            deleteOne: async () => {},
          };

          t.mock.method(Category, "findById", async () => category);
          t.mock.method(Employee, "exists", async () => false);

          const response = await request(app)
            .delete(`/api/categories/${TEST_RECORD_ID}`)
            .set("Cookie", `token=${createToken()}`);

          assert.equal(response.status, 200);
          assert.equal(response.body.success, true);
        },
      );

      await t.test(
        "Super Admin should be able to delete employees",
        async (t) => {
          authenticateAs(t, ROLES.SUPER_ADMIN);

          const employee = {
            deleteOne: async () => {},
          };

          t.mock.method(Employee, "findById", async () => employee);

          const response = await request(app)
            .delete(`/api/employees/${TEST_RECORD_ID}`)
            .set("Cookie", `token=${createToken()}`);

          assert.equal(response.status, 200);
          assert.equal(response.body.success, true);
        },
      );
    },
  );

  await t.test(
    "HR Staff should be forbidden from deleting employees",
    async (t) => {
      const cookie = authenticateAs(t, ROLES.HR_STAFF);

      const response = await request(app)
        .delete(`/api/employees/${TEST_RECORD_ID}`)
        .set("Cookie", cookie);

      assert.equal(response.status, 403);
      assert.equal(response.body.success, false);
    },
  );

  await t.test(
    "HR Staff should be forbidden from managing categories",
    async (t) => {
      const cookie = authenticateAs(t, ROLES.HR_STAFF);

      const operations = [
        {
          method: "post",
          path: "/api/categories",
          body: { name: "RBAC Test Category" },
        },
        {
          method: "put",
          path: `/api/categories/${TEST_RECORD_ID}`,
          body: { name: "Updated Category" },
        },
        {
          method: "delete",
          path: `/api/categories/${TEST_RECORD_ID}`,
        },
      ];

      for (const operation of operations) {
        const response = await request(app)
          [operation.method](operation.path)
          .set("Cookie", cookie)
          .send(operation.body ?? {});

        assert.equal(response.status, 403);
        assert.equal(response.body.success, false);
      }
    },
  );

  await t.test(
    "Viewer should be forbidden from modifying employees",
    async (t) => {
      const cookie = authenticateAs(t, ROLES.VIEWER);

      const operations = [
        {
          method: "post",
          path: "/api/employees",
          body: {},
        },
        {
          method: "put",
          path: `/api/employees/${TEST_RECORD_ID}`,
          body: { firstName: "Updated" },
        },
        {
          method: "delete",
          path: `/api/employees/${TEST_RECORD_ID}`,
        },
      ];

      for (const operation of operations) {
        const response = await request(app)
          [operation.method](operation.path)
          .set("Cookie", cookie)
          .send(operation.body ?? {});

        assert.equal(response.status, 403);
        assert.equal(response.body.success, false);
      }
    },
  );

  await t.test(
    "Viewer should be forbidden from managing categories",
    async (t) => {
      const cookie = authenticateAs(t, ROLES.VIEWER);

      const operations = [
        {
          method: "post",
          path: "/api/categories",
          body: { name: "Viewer Test Category" },
        },
        {
          method: "put",
          path: `/api/categories/${TEST_RECORD_ID}`,
          body: { name: "Updated Category" },
        },
        {
          method: "delete",
          path: `/api/categories/${TEST_RECORD_ID}`,
        },
      ];

      for (const operation of operations) {
        const response = await request(app)
          [operation.method](operation.path)
          .set("Cookie", cookie)
          .send(operation.body ?? {});

        assert.equal(response.status, 403);
        assert.equal(response.body.success, false);
      }
    },
  );

  await t.test(
    "HR Manager should not have user management permissions",
    async () => {
      assert.equal(
        hasPermission(ROLES.HR_MANAGER, PERMISSIONS.USERS_READ),
        false,
      );

      assert.equal(
        hasPermission(ROLES.HR_MANAGER, PERMISSIONS.USERS_CREATE),
        false,
      );

      assert.equal(
        hasPermission(ROLES.HR_MANAGER, PERMISSIONS.USERS_UPDATE),
        false,
      );

      assert.equal(
        hasPermission(ROLES.HR_MANAGER, PERMISSIONS.USERS_DELETE),
        false,
      );
    },
  );

  await t.test("Super Admin should have every defined permission", async () => {
    for (const permission of Object.values(PERMISSIONS)) {
      assert.equal(
        hasPermission(ROLES.SUPER_ADMIN, permission),
        true,
        `Super Admin should have ${permission}`,
      );
    }
  });

  await t.test(
    "role permissions should not be shared between roles",
    async () => {
      assert.equal(
        hasPermission(ROLES.HR_STAFF, PERMISSIONS.EMPLOYEES_DELETE),
        false,
      );

      assert.equal(
        hasPermission(ROLES.VIEWER, PERMISSIONS.EMPLOYEES_CREATE),
        false,
      );

      assert.equal(
        hasPermission(ROLES.VIEWER, PERMISSIONS.EMPLOYEES_UPDATE),
        false,
      );

      assert.equal(
        hasPermission(ROLES.HR_MANAGER, PERMISSIONS.USERS_READ),
        false,
      );

      assert.equal(
        hasPermission("unknown_role", PERMISSIONS.EMPLOYEES_READ),
        false,
      );

      assert.deepEqual(
        ROLE_PERMISSIONS[ROLES.SUPER_ADMIN],
        Object.values(PERMISSIONS),
      );
    },
  );
});
