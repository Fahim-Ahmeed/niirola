import { Schema, model, Types } from 'mongoose';

const paymentSchema = new Schema(
  {
    /*
     * One order can have only one Payment document.
     *
     * Failed/cancelled attempts reuse the same Payment record.
     *
     * For COD advance:
     * - Payment represents only the advance payment.
     * - Remaining COD amount stays on the Order.
     */
    order: {
      type: Types.ObjectId,
      ref: 'Order',
      required: true,
      unique: true,
    },

    user: {
      type: Types.ObjectId,
      ref: 'User',
      required: true,
    },

    /*
     * Payment purpose.
     *
     * FULL_PAYMENT:
     *   Full order amount is paid online.
     *
     * COD_ADVANCE:
     *   Only the configured COD advance amount is paid online.
     *   The remaining amount is collected by the courier.
     */
    paymentType: {
      type: String,
      required: true,
      enum: ['FULL_PAYMENT', 'COD_ADVANCE'],
    },

    /*
     * Amount for the current payment attempt.
     *
     * FULL_PAYMENT:
     *   order.totalAmount
     *
     * COD_ADVANCE:
     *   order.advanceAmount
     */
    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    currency: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      default: 'BDT',
    },

    gateway: {
      type: String,
      required: true,
      enum: ['sslcommerz', 'bkash'],
    },

    status: {
      type: String,
      required: true,
      enum: ['pending', 'paid', 'failed', 'cancelled', 'refunded'],
      default: 'pending',
    },

    /*
     * Niirola's internal payment transaction ID.
     *
     * This is the ID used to correlate gateway callbacks
     * with the Payment document.
     */
    transactionId: {
      type: String,
      trim: true,
    },

    /*
     * Gateway-provided transaction/validation ID.
     *
     * Example:
     * SSLCommerz -> val_id
     */
    gatewayTransactionId: {
      type: String,
      trim: true,
    },

    initiatedAt: {
      type: Date,
      default: Date.now,
    },

    paidAt: {
      type: Date,
    },

    /*
     * Raw gateway response for audit/debugging/reconciliation.
     *
     * Do not expose this directly to customers.
     */
    gatewayResponse: {
      type: Schema.Types.Mixed,
    },

    /*
     * Refund tracking (additive; absent for payments never refunded).
     *
     * status:
     *   processing -> request sent / gateway accepted, not final
     *   unknown    -> request outcome ambiguous (timeout/network);
     *                 admin must verify in the gateway panel
     *   failed     -> gateway definitely rejected
     *   refunded   -> final success
     */
    refund: {
      status: {
        type: String,
        enum: ['processing', 'unknown', 'failed', 'refunded'],
      },
      amount: { type: Number, min: 0 },
      attempts: { type: Number, min: 0 },
      refundTransactionId: { type: String, trim: true },
      refundRefId: { type: String, trim: true },
      requestedBy: { type: Types.ObjectId, ref: 'User' },
      attemptAt: { type: Date },
      refundedAt: { type: Date },
      note: { type: String, trim: true, maxlength: 500 },
      failureReason: { type: String, trim: true, maxlength: 500 },
      gatewayResponse: { type: Schema.Types.Mixed },
    },
  },
  {
    timestamps: true,
  },
);

/*
 * ============================================================
 * INDEXES
 * ============================================================
 */

/*
 * Internal transaction ID must be unique whenever present.
 *
 * sparse: true allows Payment documents created before the
 * gateway returns a transaction ID to coexist.
 */
paymentSchema.index(
  { transactionId: 1 },
  {
    unique: true,
    sparse: true,
  },
);

/*
 * Customer payment lookup:
 *
 * transactionId + user
 *
 * Service also validates ownership using this combination.
 */
paymentSchema.index({
  transactionId: 1,
  user: 1,
});

/*
 * Gateway transaction lookup/reconciliation.
 *
 * Gateway transaction IDs should be considered together with
 * the gateway because different providers may use overlapping
 * identifier formats.
 */
paymentSchema.index({
  gateway: 1,
  gatewayTransactionId: 1,
});

/*
 * User-level payment queries.
 */
paymentSchema.index({
  user: 1,
});

export const Payment = model('Payment', paymentSchema);
