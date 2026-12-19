import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';

import {
  login,
  logout,
  getCurrentAdmin,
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

// Protected authentication endpoint
router.get('/me', authenticateAdmin, getCurrentAdmin);

export default router;
