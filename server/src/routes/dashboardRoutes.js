import { Router } from 'express';

import { getDashboardOverview } from '../controllers/dashboardController.js';

import authenticateAdmin from '../middleware/authMiddleware.js';
import authorize from '../middleware/authorize.js';
import { PERMISSIONS } from '../constants/roles.js';

const router = Router();

router.get(
  '/overview',
  authenticateAdmin,
  authorize(PERMISSIONS.DASHBOARD_READ),
  getDashboardOverview
);

export default router;
