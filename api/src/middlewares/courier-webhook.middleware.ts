import { NextFunction, Request, Response } from 'express';

import { CourierProvider } from '../models/courier-provider.model';
import {
  getCourierWebhookVerifier,
  type CourierWebhookVerificationInput,
} from '../services/courier-webhook-verifier';
import { courierWebhookProviderValidator } from '../validators/courier-webhook.validators';

export const verifyCourierWebhookMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { providerCode } = courierWebhookProviderValidator.parse(req.params);

    const normalizedProviderCode = providerCode.toUpperCase();

    const courierProvider = await CourierProvider.findOne({
      code: normalizedProviderCode,
      isActive: true,
    }).select(
      '+apiConfig.apiKey +apiConfig.apiSecret +apiConfig.username +apiConfig.password +apiConfig.storeId',
    );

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
     * The handshake does NOT contain X-PATHAO-Signature.
     * Therefore it must be handled before normal
     * webhook signature verification.
     */
    if (normalizedProviderCode === 'PATHAO' && req.body?.event === 'webhook_integration') {
      res.locals.courierProvider = courierProvider;
      res.locals.isPathaoWebhookHandshake = true;

      return next();
    }

    const verifier = getCourierWebhookVerifier(courierProvider);

    const verificationInput: CourierWebhookVerificationInput = {
      req,
      courierProvider,
      rawBody: req.rawBody,
    };

    const isValid = await verifier.verify(verificationInput);

    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid courier webhook signature',
      });
    }

    res.locals.courierProvider = courierProvider;

    next();
  } catch (error) {
    next(error);
  }
};
