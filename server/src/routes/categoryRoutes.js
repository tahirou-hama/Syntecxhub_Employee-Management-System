import { Router } from 'express';

import {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';

import authenticateAdmin from '../middleware/authMiddleware.js';
import authorize from '../middleware/authorize.js';
import { PERMISSIONS } from '../constants/roles.js';

const router = Router();

// View categories: all four roles.
router.get(
  '/',
  authenticateAdmin,
  authorize(PERMISSIONS.CATEGORIES_READ),
  getCategories
);

router.get(
  '/:id',
  authenticateAdmin,
  authorize(PERMISSIONS.CATEGORIES_READ),
  getCategoryById
);

// Manage categories: Super Admin and HR Manager.
router.post(
  '/',
  authenticateAdmin,
  authorize(PERMISSIONS.CATEGORIES_MANAGE),
  createCategory
);

router.put(
  '/:id',
  authenticateAdmin,
  authorize(PERMISSIONS.CATEGORIES_MANAGE),
  updateCategory
);

router.delete(
  '/:id',
  authenticateAdmin,
  authorize(PERMISSIONS.CATEGORIES_MANAGE),
  deleteCategory
);

export default router;
