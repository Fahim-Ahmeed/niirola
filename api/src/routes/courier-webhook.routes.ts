import { Router } from 'express';

import { processCourierWebhookController } from '../controllers/courier-webhook.controller';

import { asyncHandler } from '../middlewares/async-handler';
import { verifyCourierWebhookMiddleware } from '../middlewares/courier-webhook.middleware';

const router = Router();

/**
 * Courier webhook endpoint.
 *
 * This route is intentionally public.
 * Authentication is handled through courier-specific
 * webhook signature verification middleware.
 *
 * Example:
 * POST /api/v1/courier-webhooks/:providerCode
 */
router.post(
  '/:providerCode',
  verifyCourierWebhookMiddleware,
  asyncHandler(processCourierWebhookController),
);

export default router;
