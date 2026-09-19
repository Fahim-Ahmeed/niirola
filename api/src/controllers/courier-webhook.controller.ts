import { Request, Response } from 'express';

import { CourierProvider } from '../models/courier-provider.model';
import { getCourierWebhookAdapter } from '../services/courier-webhook-adapter';
import { processCourierWebhook } from '../services/courier-webhook.service';

import {
  courierWebhookProviderValidator,
  processCourierWebhookValidator,
} from '../validators/courier-webhook.validators';

/* =========================================================
 * PATHAO WEBHOOK HANDSHAKE
 * =========================================================
 *
 * This value MUST come from environment/configuration.
 *
 * Never hardcode provider secrets in source code.
 * ========================================================= */

const PATHAO_HANDSHAKE_SECRET = process.env.PATHAO_MERCHANT_WEBHOOK_INTEGRATION_SECRET;

/* =========================================================
 * PROCESS COURIER WEBHOOK
 * ========================================================= */

export const processCourierWebhookController = async (req: Request, res: Response) => {
  const { providerCode } = courierWebhookProviderValidator.parse(req.params);

  const normalizedProviderCode = providerCode.toUpperCase();

  /* =======================================================
   * COURIER PROVIDER
   * ======================================================= */

  const courierProvider =
    res.locals.courierProvider ??
    (await CourierProvider.findOne({
      code: normalizedProviderCode,
      isActive: true,
    }));

  if (!courierProvider) {
    return res.status(404).json({
      success: false,
      message: 'Courier provider not found',
    });
  }

  if (!courierProvider.isActive) {
    return res.status(400).json({
      success: false,
      message: 'Courier provider is inactive',
    });
  }

  if (!courierProvider.supportsWebhook) {
    return res.status(400).json({
      success: false,
      message: 'Courier provider does not support webhook',
    });
  }

  /* =======================================================
   * PATHAO HANDSHAKE
   * =======================================================
   *
   * Pathao sends:
   *
   * {
   *   "event": "webhook_integration"
   * }
   *
   * Expected response:
   *
   * - HTTP 202
   * - X-Pathao-Merchant-Webhook-Integration-Secret
   *
   * The handshake detection itself is expected to be handled
   * by the webhook middleware.
   * ======================================================= */

  if (res.locals.isPathaoWebhookHandshake === true && normalizedProviderCode === 'PATHAO') {
    if (!PATHAO_HANDSHAKE_SECRET) {
      throw new Error('PATHAO_MERCHANT_WEBHOOK_INTEGRATION_SECRET is not configured');
    }

    res.setHeader('X-Pathao-Merchant-Webhook-Integration-Secret', PATHAO_HANDSHAKE_SECRET);

    return res.status(202).json({
      success: true,
      message: 'Pathao webhook integration verified',
    });
  }

  /* =======================================================
   * WEBHOOK ADAPTER
   * ======================================================= */

  const adapter = getCourierWebhookAdapter(courierProvider);

  /* =======================================================
   * NORMALIZE PROVIDER PAYLOAD
   * =======================================================
   *
   * Provider-specific payload structure is handled by the
   * provider adapter.
   *
   * Controller does not contain provider-specific mapping
   * logic.
   * ======================================================= */

  const normalizedData = adapter.normalize({
    courierProvider,
    payload: req.body,
    headers: req.headers,
  });

  /* =======================================================
   * VALIDATE NORMALIZED WEBHOOK
   * ======================================================= */

  const validatedData = processCourierWebhookValidator.parse({
    courierProviderId: courierProvider._id.toString(),

    eventId: normalizedData.eventId,

    eventType: normalizedData.eventType,

    trackingNumber: normalizedData.trackingNumber,

    courierReference: normalizedData.courierReference,

    status: normalizedData.status,

    note: normalizedData.note,

    occurredAt: normalizedData.occurredAt,

    failureReason: normalizedData.failureReason,

    payload: req.body,
  });

  /* =======================================================
   * PROCESS WEBHOOK
   * ======================================================= */

  const result = await processCourierWebhook(validatedData);

  /* =======================================================
   * DUPLICATE / ALREADY PROCESSING
   * =======================================================
   *
   * duplicate=true does not necessarily mean that the event
   * was successfully processed before.
   *
   * It can represent an existing:
   *
   * - processed event
   * - received event
   * - processing event
   *
   * The service owns the exact state.
   * ======================================================= */

  if (result.duplicate) {
    return res.status(202).json({
      success: true,
      message: 'Webhook event already received or is being processed',
      data: result,
    });
  }

  /* =======================================================
   * SUCCESS
   * ======================================================= */

  return res.status(202).json({
    success: true,
    message: 'Courier webhook processed successfully',
    data: result,
  });
};
