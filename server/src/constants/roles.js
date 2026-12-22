
export const ROLES = Object.freeze({
  SUPER_ADMIN: 'super_admin',
  HR_MANAGER: 'hr_manager',
  HR_STAFF: 'hr_staff',
  VIEWER: 'viewer',
});

export const ROLE_LABELS = Object.freeze({
  [ROLES.SUPER_ADMIN]: 'Super Admin',
  [ROLES.HR_MANAGER]: 'HR Manager',
  [ROLES.HR_STAFF]: 'HR Staff',
  [ROLES.VIEWER]: 'Viewer',
});

export const PERMISSIONS = Object.freeze({
  DASHBOARD_READ: 'dashboard:read',

  EMPLOYEES_READ: 'employees:read',
  EMPLOYEES_CREATE: 'employees:create',
  EMPLOYEES_UPDATE: 'employees:update',
  EMPLOYEES_DELETE: 'employees:delete',

  CATEGORIES_READ: 'categories:read',
  CATEGORIES_MANAGE: 'categories:manage',

  USERS_READ: 'users:read',
  USERS_CREATE: 'users:create',
  USERS_UPDATE: 'users:update',
  USERS_DELETE: 'users:delete',

  PROFILE_READ_SELF: 'profile:read:self',
  PROFILE_UPDATE_SELF: 'profile:update:self',

  REPORTS_READ: 'reports:read',
});

export const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.SUPER_ADMIN]: Object.freeze(
    Object.values(PERMISSIONS)
  ),

  [ROLES.HR_MANAGER]: Object.freeze([
    PERMISSIONS.DASHBOARD_READ,
    PERMISSIONS.EMPLOYEES_READ,
    PERMISSIONS.EMPLOYEES_CREATE,
    PERMISSIONS.EMPLOYEES_UPDATE,
    PERMISSIONS.EMPLOYEES_DELETE,
    PERMISSIONS.CATEGORIES_READ,
    PERMISSIONS.CATEGORIES_MANAGE,
    PERMISSIONS.PROFILE_READ_SELF,
    PERMISSIONS.PROFILE_UPDATE_SELF,
    PERMISSIONS.REPORTS_READ,
  ]),

  [ROLES.HR_STAFF]: Object.freeze([
    PERMISSIONS.DASHBOARD_READ,
    PERMISSIONS.EMPLOYEES_READ,
    PERMISSIONS.EMPLOYEES_CREATE,
    PERMISSIONS.EMPLOYEES_UPDATE,
    PERMISSIONS.CATEGORIES_READ,
    PERMISSIONS.PROFILE_READ_SELF,
    PERMISSIONS.PROFILE_UPDATE_SELF,
  ]),

  [ROLES.VIEWER]: Object.freeze([
    PERMISSIONS.DASHBOARD_READ,
    PERMISSIONS.EMPLOYEES_READ,
    PERMISSIONS.CATEGORIES_READ,
    PERMISSIONS.PROFILE_READ_SELF,
    PERMISSIONS.PROFILE_UPDATE_SELF,
    PERMISSIONS.REPORTS_READ,
  ]),
});

export const hasPermission = (role, permission) => {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
};
