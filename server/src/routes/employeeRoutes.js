import { Router } from 'express';

import {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from '../controllers/employeeController.js';

import authenticateAdmin from '../middleware/authMiddleware.js';
import authorize from '../middleware/authorize.js';
import { PERMISSIONS } from '../constants/roles.js';

const router = Router();

// View employees: all four roles.
router.get(
  '/',
  authenticateAdmin,
  authorize(PERMISSIONS.EMPLOYEES_READ),
  getEmployees
);

router.get(
  '/:id',
  authenticateAdmin,
  authorize(PERMISSIONS.EMPLOYEES_READ),
  getEmployeeById
);

// Create employees: Super Admin, HR Manager, HR Staff.
router.post(
  '/',
  authenticateAdmin,
  authorize(PERMISSIONS.EMPLOYEES_CREATE),
  createEmployee
);

// Update employees: Super Admin, HR Manager, HR Staff.
router.put(
  '/:id',
  authenticateAdmin,
  authorize(PERMISSIONS.EMPLOYEES_UPDATE),
  updateEmployee
);

// Delete employees: Super Admin and HR Manager only.
router.delete(
  '/:id',
  authenticateAdmin,
  authorize(PERMISSIONS.EMPLOYEES_DELETE),
  deleteEmployee
);

export default router;
