import { Router } from 'express';

import {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from '../controllers/employeeController.js';

const router = Router();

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