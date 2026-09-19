import { model, Schema, Types } from 'mongoose';

const courierWebhookEventSchema = new Schema(
  {
    courierProvider: {
      type: Types.ObjectId,
      ref: 'CourierProvider',
      required: true,
      index: true,
    },

    /**
     * Unique event ID supplied by the courier.
     *
     * Used for webhook idempotency.
     */
    eventId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    eventType: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    trackingNumber: {
      type: String,
      trim: true,
      maxlength: 150,
      index: true,
    },

    shipment: {
      type: Types.ObjectId,
      ref: 'Shipment',
      index: true,
    },

    status: {
      type: String,
      enum: ['received', 'processing', 'processed', 'ignored', 'failed'],
      default: 'received',
      required: true,
      index: true,
    },

    payload: {
      type: Schema.Types.Mixed,
      required: true,
    },

    processingError: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    processedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

/**
 * Same courier must not process the same event twice.
 */
courierWebhookEventSchema.index(
  {
    courierProvider: 1,
    eventId: 1,
  },
  {
    unique: true,
  },
);

courierWebhookEventSchema.index({
  courierProvider: 1,
  eventType: 1,
  createdAt: -1,
});

courierWebhookEventSchema.index({
  trackingNumber: 1,
  createdAt: -1,
});

export const CourierWebhookEvent = model('CourierWebhookEvent', courierWebhookEventSchema);
