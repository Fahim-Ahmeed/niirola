import { Router } from 'express';

import { getAdminDashboardController } from '../controllers/dashboard.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';

const router = Router();

/*
 * ============================================================
 * ADMIN DASHBOARD
 * ============================================================
 *
 * Authentication
 *      ↓
 * Admin authorization
 *      ↓
 * Dashboard controller
 */

router.get('/', authMiddleware, adminMiddleware, getAdminDashboardController);

export default router;
