import { Router } from 'express';

import {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from '../controllers/employeeController.js';

import authenticateAdmin from '../middleware/authMiddleware.js';

const router = Router();

// All employee endpoints require admin authentication.
router.use(authenticateAdmin);

// Employee listing and creation
router.route('/')
  .get(getEmployees)
  .post(createEmployee);

// Individual employee operations
router.route('/:id')
  .get(getEmployeeById)
  .put(updateEmployee)
  .delete(deleteEmployee);

export default router;