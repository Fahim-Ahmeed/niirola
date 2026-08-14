import { Router } from 'express';

import { updateAdminUserRole } from '../controllers/admin.controller';

import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';

const router = Router();

router.patch('/users/:userId/role', authMiddleware, adminMiddleware, updateAdminUserRole);

export default router;
