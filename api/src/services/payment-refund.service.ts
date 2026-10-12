import { Types } from 'mongoose';

import { Order, Payment } from '../models';

import { getPaymentGateway } from './payment/payment.gateway.factory';

export type RefundResolution = 'RETRY' | 'MARK_REFUNDED';

interface RefundOrderPaymentInput {
  orderId: string;
  adminUserId: string;
  note?: string;
  resolution?: RefundResolution;
}

const AMBIGUOUS_STATES = ['processing', 'unknown'] as const;

const validateObjectId = (id: string, fieldName: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error(`INVALID_${fieldName.toUpperCase()}_ID`);
  }
};

const summarize = (payment: {
  _id: unknown;
  status: string;
  amount: number;
  refund?: {
    status?: string | null;
    refundRefId?: string | null;
    refundedAt?: Date | null;
    failureReason?: string | null;
  } | null;
}) => ({
  paymentId: String(payment._id),
  paymentStatus: payment.status,
  amount: payment.amount,
  refundStatus: payment.refund?.status ?? null,
  refundRefId: payment.refund?.refundRefId ?? null,
  refundedAt: payment.refund?.refundedAt ?? null,
  failureReason: payment.refund?.failureReason ?? null,
});

/*
 * ============================================================
 * REFUND ORDER PAYMENT (ADMIN)
 * ============================================================
 *
 * Refunds the online payment of a CANCELLED order
 * (typically after resolveUndeliveredShipmentOrder returned
 * refundRequired = true).
 *
 * Safety model:
 * - Atomic compare-and-set claim on Payment.refund, so two admins
 *   cannot send two refunds at once.
 * - Ambiguous outcome (timeout / network / non-2xx) => status
 *   "unknown". The admin must verify in the SSLCommerz panel, then
 *   call again with resolution RETRY (same refund_trans_id, so the
 *   gateway can de-duplicate) or MARK_REFUNDED.
 * - A definite gateway rejection => "failed"; a later retry uses a
 *   NEW refund_trans_id.
 * ============================================================
 */
export const refundOrderPayment = async ({
  orderId,
  adminUserId,
  note,
  resolution,
}: RefundOrderPaymentInput) => {
  validateObjectId(orderId, 'order');
  validateObjectId(adminUserId, 'admin user');

  const order = await Order.findById(orderId).select('_id status').lean();

  if (!order) {
    throw new Error('ORDER_NOT_FOUND');
  }

  if (order.status !== 'cancelled') {
    throw new Error('REFUND_ORDER_NOT_CANCELLED');
  }

  const payment = await Payment.findOne({ order: order._id });

  if (!payment) {
    throw new Error('PAYMENT_NOT_FOUND');
  }

  /* Idempotent: already refunded. */
  if (payment.status === 'refunded') {
    return { alreadyRefunded: true, ...summarize(payment) };
  }

  if (payment.status !== 'paid') {
    throw new Error('PAYMENT_NOT_REFUNDABLE');
  }

  const observedStatus = payment.refund?.status ?? null;
  const observedAttemptAt = payment.refund?.attemptAt ?? null;

  const isAmbiguous = (AMBIGUOUS_STATES as readonly (string | null)[]).includes(observedStatus);

  if (isAmbiguous && !resolution) {
    throw new Error('REFUND_REQUIRES_RESOLUTION');
  }

  if (resolution && !isAmbiguous) {
    throw new Error('REFUND_RESOLUTION_NOT_APPLICABLE');
  }

  const now = new Date();

  /* ---------------- MARK_REFUNDED (manual verification) ---------------- */
  if (resolution === 'MARK_REFUNDED') {
    if (!note) {
      throw new Error('REFUND_NOTE_REQUIRED');
    }

    const marked = await Payment.findOneAndUpdate(
      {
        _id: payment._id,
        status: 'paid',
        'refund.status': observedStatus,
        'refund.attemptAt': observedAttemptAt,
      },
      {
        $set: {
          status: 'refunded',
          'refund.status': 'refunded',
          'refund.refundedAt': now,
          'refund.requestedBy': new Types.ObjectId(adminUserId),
          'refund.note': `MANUAL: ${note}`.slice(0, 500),
        },
      },
      { new: true },
    );

    if (!marked) {
      throw new Error('REFUND_CONCURRENT_UPDATE');
    }

    return { alreadyRefunded: false, ...summarize(marked) };
  }

  /* ---------------- GATEWAY REFUND ---------------- */
  const gateway = getPaymentGateway(payment.gateway);

  if (!gateway.refundPayment) {
    throw new Error('REFUND_NOT_SUPPORTED_BY_GATEWAY');
  }

  const bankTransactionId = (payment.gatewayResponse as { bank_tran_id?: unknown } | undefined)
    ?.bank_tran_id;

  if (typeof bankTransactionId !== 'string' || !bankTransactionId.trim()) {
    throw new Error('REFUND_BANK_TRANSACTION_ID_MISSING');
  }

  /*
   * New refund_trans_id only after a definite failure or on first
   * attempt. Ambiguous retry reuses the previous id.
   */
  const previousAttempts = payment.refund?.attempts ?? 0;
  const reuseId = isAmbiguous && payment.refund?.refundTransactionId;
  const attempts = reuseId ? Math.max(previousAttempts, 1) : previousAttempts + 1;
  const refundTransactionId = reuseId || `RF-${payment._id.toString()}-${attempts}`;

  /* Atomic claim (compare-and-set on observed refund state). */
  const claimed = await Payment.findOneAndUpdate(
    {
      _id: payment._id,
      status: 'paid',
      'refund.status': observedStatus,
      'refund.attemptAt': observedAttemptAt,
    },
    {
      $set: {
        'refund.status': 'processing',
        'refund.amount': payment.amount,
        'refund.attempts': attempts,
        'refund.refundTransactionId': refundTransactionId,
        'refund.requestedBy': new Types.ObjectId(adminUserId),
        'refund.attemptAt': now,
        'refund.note': note?.slice(0, 500),
        'refund.failureReason': undefined,
      },
    },
    { new: true },
  );

  if (!claimed) {
    throw new Error('REFUND_CONCURRENT_UPDATE');
  }

  let result;

  try {
    result = await gateway.refundPayment({
      bankTransactionId: bankTransactionId.trim(),
      amount: payment.amount,
      remarks: note ?? `Refund for cancelled order ${order._id.toString()}`,
      refundTransactionId,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown refund error';

    /* Nothing was sent when credentials are missing => safe to retry. */
    const definite = message === 'SSLCOMMERZ_CREDENTIALS_MISSING';

    await Payment.updateOne(
      { _id: payment._id },
      {
        $set: {
          'refund.status': definite ? 'failed' : 'unknown',
          'refund.failureReason': message.slice(0, 480),
        },
      },
    );

    throw new Error(definite ? message : 'REFUND_STATE_UNKNOWN');
  }

  if (result.status === 'success') {
    const done = await Payment.findOneAndUpdate(
      { _id: payment._id },
      {
        $set: {
          status: 'refunded',
          'refund.status': 'refunded',
          'refund.refundedAt': new Date(),
          'refund.refundRefId': result.refundRefId,
          'refund.gatewayResponse': result.rawResponse,
        },
      },
      { new: true },
    );

    return { alreadyRefunded: false, ...summarize(done ?? claimed) };
  }

  if (result.status === 'processing') {
    const pending = await Payment.findOneAndUpdate(
      { _id: payment._id },
      {
        $set: {
          'refund.status': 'processing',
          'refund.refundRefId': result.refundRefId,
          'refund.gatewayResponse': result.rawResponse,
        },
      },
      { new: true },
    );

    return { alreadyRefunded: false, ...summarize(pending ?? claimed) };
  }

  const failed = await Payment.findOneAndUpdate(
    { _id: payment._id },
    {
      $set: {
        'refund.status': 'failed',
        'refund.failureReason': (result.errorReason ?? 'Gateway rejected refund').slice(0, 480),
        'refund.gatewayResponse': result.rawResponse,
      },
    },
    { new: true },
  );

  throw Object.assign(new Error('REFUND_REJECTED_BY_GATEWAY'), {
    details: summarize(failed ?? claimed),
  });
};
