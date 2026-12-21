import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';

import {
  login,
  logout,
  getCurrentAdmin,
  updateProfile,
  changePassword,
} from '../controllers/authController.js';

import authenticateAdmin from '../middleware/authMiddleware.js';

const router = Router();

// Limit repeated login attempts.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again in 15 minutes.',
  },
});

// Public authentication endpoints
router.post('/login', loginLimiter, login);
router.post('/logout', logout);

// Protected authentication and profile endpoints
router.get('/me', authenticateAdmin, getCurrentAdmin);
router.patch('/profile', authenticateAdmin, updateProfile);
router.patch('/password', authenticateAdmin, changePassword);

export default router;