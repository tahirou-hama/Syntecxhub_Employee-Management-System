import { Router } from 'express';

import { PERMISSIONS } from '../constants/roles.js';
import authenticateAdmin from '../middleware/authMiddleware.js';
import authorize from '../middleware/authorize.js';

import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deactivateUser,
  activateUser,
} from '../controllers/userController.js';

const router = Router();

// Every User Management endpoint requires authentication.
router.use(authenticateAdmin);

// Read user accounts.
router.get(
  '/',
  authorize(PERMISSIONS.USERS_READ),
  getUsers
);

router.get(
  '/:id',
  authorize(PERMISSIONS.USERS_READ),
  getUserById
);

// Create and update user accounts.
router.post(
  '/',
  authorize(PERMISSIONS.USERS_CREATE),
  createUser
);

router.put(
  '/:id',
  authorize(PERMISSIONS.USERS_UPDATE),
  updateUser
);

// Reactivate a previously deactivated account.
router.patch(
  '/:id/activate',
  authorize(PERMISSIONS.USERS_UPDATE),
  activateUser
);

// Soft-delete: deactivate without removing the database record.
router.delete(
  '/:id',
  authorize(PERMISSIONS.USERS_DELETE),
  deactivateUser
);

export default router;
