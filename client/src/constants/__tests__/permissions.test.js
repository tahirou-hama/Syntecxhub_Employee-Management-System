import { describe, it, expect } from 'vitest';

import {
  ROLES,
  ROLE_PERMISSIONS,
  PERMISSIONS,
  hasPermission,
} from '../permissions';

describe('Role-based permissions', () => {
  it('grants every defined permission to Super Admin', () => {
    Object.values(PERMISSIONS).forEach((permission) => {
      expect(
        hasPermission(ROLES.SUPER_ADMIN, permission),
      ).toBe(true);
    });
  });

  it('grants HR Manager employee and category management permissions', () => {
    expect(
      hasPermission(ROLES.HR_MANAGER, PERMISSIONS.EMPLOYEES_CREATE),
    ).toBe(true);

    expect(
      hasPermission(ROLES.HR_MANAGER, PERMISSIONS.EMPLOYEES_UPDATE),
    ).toBe(true);

    expect(
      hasPermission(ROLES.HR_MANAGER, PERMISSIONS.EMPLOYEES_DELETE),
    ).toBe(true);

    expect(
      hasPermission(ROLES.HR_MANAGER, PERMISSIONS.CATEGORIES_MANAGE),
    ).toBe(true);
  });

  it('does not allow HR Manager to manage users', () => {
    expect(
      hasPermission(ROLES.HR_MANAGER, PERMISSIONS.USERS_READ),
    ).toBe(false);

    expect(
      hasPermission(ROLES.HR_MANAGER, PERMISSIONS.USERS_CREATE),
    ).toBe(false);
  });

  it('allows HR Staff to create and update employees', () => {
    expect(
      hasPermission(ROLES.HR_STAFF, PERMISSIONS.EMPLOYEES_CREATE),
    ).toBe(true);

    expect(
      hasPermission(ROLES.HR_STAFF, PERMISSIONS.EMPLOYEES_UPDATE),
    ).toBe(true);
  });

  it('does not allow HR Staff to delete employees or manage categories', () => {
    expect(
      hasPermission(ROLES.HR_STAFF, PERMISSIONS.EMPLOYEES_DELETE),
    ).toBe(false);

    expect(
      hasPermission(ROLES.HR_STAFF, PERMISSIONS.CATEGORIES_MANAGE),
    ).toBe(false);
  });

  it('allows Viewer to read employees and categories', () => {
    expect(
      hasPermission(ROLES.VIEWER, PERMISSIONS.EMPLOYEES_READ),
    ).toBe(true);

    expect(
      hasPermission(ROLES.VIEWER, PERMISSIONS.CATEGORIES_READ),
    ).toBe(true);
  });

  it('does not allow Viewer to modify employees or categories', () => {
    expect(
      hasPermission(ROLES.VIEWER, PERMISSIONS.EMPLOYEES_CREATE),
    ).toBe(false);

    expect(
      hasPermission(ROLES.VIEWER, PERMISSIONS.EMPLOYEES_UPDATE),
    ).toBe(false);

    expect(
      hasPermission(ROLES.VIEWER, PERMISSIONS.EMPLOYEES_DELETE),
    ).toBe(false);

    expect(
      hasPermission(ROLES.VIEWER, PERMISSIONS.CATEGORIES_MANAGE),
    ).toBe(false);
  });

  it('allows all roles to read and update their own profile', () => {
    Object.values(ROLES).forEach((role) => {
      expect(
        hasPermission(role, PERMISSIONS.PROFILE_READ_SELF),
      ).toBe(true);

      expect(
        hasPermission(role, PERMISSIONS.PROFILE_UPDATE_SELF),
      ).toBe(true);
    });
  });

  it('returns false for unknown roles and permissions', () => {
    expect(hasPermission('unknown_role', PERMISSIONS.DASHBOARD_READ))
      .toBe(false);

    expect(hasPermission(ROLES.VIEWER, 'unknown:permission'))
      .toBe(false);
  });

  it('keeps the permission matrix defined for all four roles', () => {
    expect(Object.keys(ROLE_PERMISSIONS)).toEqual(
      expect.arrayContaining([
        ROLES.SUPER_ADMIN,
        ROLES.HR_MANAGER,
        ROLES.HR_STAFF,
        ROLES.VIEWER,
      ]),
    );
  });
});
