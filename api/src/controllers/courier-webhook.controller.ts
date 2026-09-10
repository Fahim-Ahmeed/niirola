import { Request, Response } from 'express';

import { CourierProvider } from '../models/courier-provider.model';
import { getCourierWebhookAdapter } from '../services/courier-webhook-adapter';
import { processCourierWebhook } from '../services/courier-webhook.service';
import {
  courierWebhookProviderValidator,
  processCourierWebhookValidator,
} from '../validators/courier-webhook.validators';

const PATHAO_HANDSHAKE_SECRET = 'f3992ecc-59da-4cbe-a049-a13da2018d51';

export const processCourierWebhookController = async (req: Request, res: Response) => {
  const { providerCode } = courierWebhookProviderValidator.parse(req.params);

  const normalizedProviderCode = providerCode.toUpperCase();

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

  if (!courierProvider.supportsWebhook) {
    return res.status(400).json({
      success: false,
      message: 'Courier provider does not support webhook',
    });
  }

  /**
   * Pathao webhook integration handshake.
   *
   * Pathao sends:
   * {
   *   "event": "webhook_integration"
   * }
   *
   * Requirements:
   * - HTTP 202
   * - X-Pathao-Merchant-Webhook-Integration-Secret header
   */
  if (res.locals.isPathaoWebhookHandshake === true && normalizedProviderCode === 'PATHAO') {
    res.setHeader('X-Pathao-Merchant-Webhook-Integration-Secret', PATHAO_HANDSHAKE_SECRET);

    return res.status(202).json({
      success: true,
      message: 'Pathao webhook integration verified',
    });
  }

  /**
   * Actual courier webhook event.
   */
  const adapter = getCourierWebhookAdapter(courierProvider);

  const normalizedData = adapter.normalize({
    courierProvider,
    payload: req.body,
    headers: req.headers,
  });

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

  const result = await processCourierWebhook(validatedData);

  if (result.duplicate) {
    return res.status(202).json({
      success: true,
      message: 'Webhook event already processed',
      data: result,
    });
  }

  return res.status(202).json({
    success: true,
    message: 'Courier webhook processed successfully',
    data: result,
  });
};
