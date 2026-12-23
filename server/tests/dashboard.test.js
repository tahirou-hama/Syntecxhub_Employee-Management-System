import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import jwt from "jsonwebtoken";

import app from "../src/app.js";

import Admin from "../src/models/Admin.js";
import Employee from "../src/models/Employee.js";
import Category from "../src/models/Category.js";

import { env } from "../src/config/env.js";
import { ROLES } from "../src/constants/roles.js";

const TEST_ADMIN_ID = "507f1f77bcf86cd799439011";

const createToken = () => jwt.sign({ sub: TEST_ADMIN_ID }, env.jwtSecret);

const authenticateAs = (t, role) => {
  t.mock.method(Admin, "findById", async () => ({
    _id: TEST_ADMIN_ID,
    name: "Dashboard Test User",
    email: "dashboard@example.com",
    role,
    isActive: true,
  }));

  return `token=${createToken()}`;
};

const mockDashboardOperations = (t) => {
  t.mock.method(Employee, "countDocuments", async (filter = {}) => {
    if (filter.status === "active") return 4;
    if (filter.status === "inactive") return 2;

    return 6;
  });

  t.mock.method(Category, "countDocuments", async () => 3);

  t.mock.method(Employee, "aggregate", async (pipeline) => {
    const groupId = pipeline[0]?.$group?._id;

    if (groupId === "$category") {
      return [
        {
          categoryId: "507f1f77bcf86cd799439012",
          categoryName: "Engineering",
          employeeCount: 4,
        },
        {
          categoryId: "507f1f77bcf86cd799439013",
          categoryName: "Finance",
          employeeCount: 2,
        },
      ];
    }

    return [
      {
        year: 2026,
        month: 11,
        employeeCount: 2,
      },
      {
        year: 2026,
        month: 12,
        employeeCount: 4,
      },
    ];
  });

  t.mock.method(Employee, "find", () => {
    const query = {
      select() {
        return this;
      },

      populate() {
        return this;
      },

      sort() {
        return this;
      },

      limit() {
        return this;
      },

      lean: async () => [
        {
          _id: "507f1f77bcf86cd799439014",
          firstName: "Amina",
          lastName: "Yusuf",
          email: "amina@example.com",
          position: "Software Developer",
          status: "active",
          category: {
            _id: "507f1f77bcf86cd799439012",
            name: "Engineering",
          },
          createdAt: new Date("2026-12-10T10:00:00.000Z"),
        },
      ],
    };

    return query;
  });
};

test("Dashboard API", async (t) => {
  await t.test("should reject requests without authentication", async () => {
    const response = await request(app).get("/api/dashboard/overview");

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
  });

  const roles = Object.values(ROLES);

  for (const role of roles) {
    await t.test(
      `should allow ${role} to access dashboard analytics`,
      async (t) => {
        const cookie = authenticateAs(t, role);

        mockDashboardOperations(t);

        const response = await request(app)
          .get("/api/dashboard/overview")
          .set("Cookie", cookie);

        assert.equal(response.status, 200);
        assert.equal(response.body.success, true);

        const { data } = response.body;

        assert.equal(data.totalEmployees, 6);
        assert.equal(data.activeEmployees, 4);
        assert.equal(data.inactiveEmployees, 2);
        assert.equal(data.totalCategories, 3);

        assert.equal(data.categoryDistribution.length, 2);
        assert.equal(data.categoryDistribution[0].categoryName, "Engineering");

        assert.equal(data.monthlyHiring.length, 2);
        assert.equal(data.monthlyHiring[1].employeeCount, 4);

        assert.equal(data.recentEmployees.length, 1);
        assert.equal(data.recentEmployees[0].firstName, "Amina");
        assert.equal(data.recentEmployees[0].category.name, "Engineering");

        // Individual employee salary information must not be exposed.
        assert.equal(Object.hasOwn(data.recentEmployees[0], "salary"), false);
      },
    );
  }
});
