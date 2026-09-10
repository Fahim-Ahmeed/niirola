import { Router } from 'express';

import { getAdminDashboardController } from '../controllers/dashboard.controller';
import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';

const router = Router();

/*
 * ============================================================
 * ADMIN DASHBOARD
 * ============================================================
 *
 * Admin authentication + authorization
 *      ↓
 * Dashboard controller
 */

router.get('/', adminAuthMiddleware, getAdminDashboardController);

export default router;
