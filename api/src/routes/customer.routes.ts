import { Router } from 'express';

import {
  getAdminCustomersController,
  getAdminCustomerByIdController,
  activateCustomerController,
  deactivateCustomerController,
} from '../controllers/customer.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';

const router = Router();

router.get('/admin', adminAuthMiddleware, getAdminCustomersController);

router.get('/admin/:id', adminAuthMiddleware, getAdminCustomerByIdController);

router.patch('/admin/:id/activate', adminAuthMiddleware, activateCustomerController);

router.patch('/admin/:id/deactivate', adminAuthMiddleware, deactivateCustomerController);

export default router;
