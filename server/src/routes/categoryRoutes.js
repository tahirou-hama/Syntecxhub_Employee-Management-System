import { Router } from 'express';

import {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';

import authenticateAdmin from '../middleware/authMiddleware.js';

const router = Router();

// All category endpoints require admin authentication.
router.use(authenticateAdmin);

// Read categories
router.get('/', getCategories);
router.get('/:id', getCategoryById);

// Category management
router.post('/', createCategory);
router.put('/:id', updateCategory);
router.delete('/:id', deleteCategory);

export default router;
