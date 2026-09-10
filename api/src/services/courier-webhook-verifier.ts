import crypto from 'crypto';
import type { Request } from 'express';

import type { CourierProviderWebhookData } from '../types/courier-provider.types';

export interface CourierWebhookVerificationInput {
  req: Request;
  courierProvider: CourierProviderWebhookData;
  rawBody?: string | Buffer;
}

export interface CourierWebhookVerifier {
  verify(input: CourierWebhookVerificationInput): Promise<boolean> | boolean;
}

/**
 * Generic HMAC SHA-256 webhook verifier.
 *
 * Used for providers whose webhook signature is generated
 * from the raw request body.
 */
export class HmacSha256WebhookVerifier implements CourierWebhookVerifier {
  private readonly signatureHeader: string;
  private readonly secret: string;

  constructor(signatureHeader: string, secret: string) {
    this.signatureHeader = signatureHeader.toLowerCase();
    this.secret = secret;
  }

  verify(input: CourierWebhookVerificationInput): boolean {
    const signatureHeaderValue = input.req.headers[this.signatureHeader];

    if (!signatureHeaderValue) {
      return false;
    }

    const signature = Array.isArray(signatureHeaderValue)
      ? signatureHeaderValue[0]
      : signatureHeaderValue;

    if (!signature) {
      return false;
    }

    const rawBody = input.rawBody ?? JSON.stringify(input.req.body);

    const payload = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(rawBody);

    const expectedSignature = crypto
      .createHmac('sha256', this.secret)
      .update(payload)
      .digest('hex');

    const receivedSignature = signature.trim();

    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');

    const receivedBuffer = Buffer.from(receivedSignature, 'utf8');

    if (expectedBuffer.length !== receivedBuffer.length) {
      return false;
    }

    return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
  }
}

/**
 * Pathao webhook verifier.
 *
 * Pathao documentation specifies that the value sent
 * through X-PATHAO-Signature must exactly match the
 * webhook Secret configured during webhook integration.
 */
export class PathaoWebhookVerifier implements CourierWebhookVerifier {
  private readonly secret: string;

  constructor(secret: string) {
    this.secret = secret;
  }

  verify(input: CourierWebhookVerificationInput): boolean {
    const signatureHeaderValue = input.req.headers['x-pathao-signature'];

    if (!signatureHeaderValue) {
      return false;
    }

    const receivedSignature = Array.isArray(signatureHeaderValue)
      ? signatureHeaderValue[0]
      : signatureHeaderValue;

    if (!receivedSignature) {
      return false;
    }

    const received = receivedSignature.trim();

    const expectedBuffer = Buffer.from(this.secret, 'utf8');

    const receivedBuffer = Buffer.from(received, 'utf8');

    if (expectedBuffer.length !== receivedBuffer.length) {
      return false;
    }

    return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
  }
}

/**
 * Returns the appropriate webhook verifier
 * for the configured courier provider.
 */
export const getCourierWebhookVerifier = (
  courierProvider: CourierProviderWebhookData,
): CourierWebhookVerifier => {
  const providerCode = courierProvider.code.toUpperCase();

  if (providerCode === 'GENERIC') {
    const secret = process.env.GENERIC_COURIER_WEBHOOK_SECRET;

    if (!secret) {
      throw new Error('GENERIC_COURIER_WEBHOOK_SECRET is not configured');
    }

    return new HmacSha256WebhookVerifier('x-webhook-signature', secret);
  }

  if (providerCode === 'PATHAO') {
    const secret = process.env.PATHAO_WEBHOOK_SECRET;

    if (!secret) {
      throw new Error('PATHAO_WEBHOOK_SECRET is not configured');
    }

    return new PathaoWebhookVerifier(secret);
  }

  throw new Error(`Webhook verification is not configured for courier provider: ${providerCode}`);
};
