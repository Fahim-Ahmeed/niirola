import { model, models, Schema, Types } from 'mongoose';

const shipmentTrackingHistorySchema = new Schema(
  {
    status: {
      type: String,
      enum: [
        'pending',
        'created',
        'picked_up',
        'in_transit',
        'out_for_delivery',
        'delivered',
        'cancelled',
        'returned',
        'failed',
      ],
      required: true,
    },

    note: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    source: {
      type: String,
      enum: ['SYSTEM', 'ADMIN', 'COURIER', 'WEBHOOK'],
      required: true,
    },

    occurredAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  { _id: false },
);

const shipmentSchema = new Schema(
  {
    /**
     * One order can have only one shipment.
     *
     * This also provides database-level protection
     * against concurrent shipment assignment requests.
     */
    order: {
      type: Types.ObjectId,
      ref: 'Order',
      required: true,
    },

    courierProvider: {
      type: Types.ObjectId,
      ref: 'CourierProvider',
      required: true,
      index: true,
    },

    shippingRate: {
      type: Types.ObjectId,
      ref: 'ShippingRate',
    },

    trackingNumber: {
      type: String,
      trim: true,
      maxlength: 150,
    },

    status: {
      type: String,
      enum: [
        'pending',
        'created',
        'picked_up',
        'in_transit',
        'out_for_delivery',
        'delivered',
        'cancelled',
        'returned',
        'failed',
      ],
      default: 'pending',
      required: true,
      index: true,
    },

    packageWeight: {
      type: Number,
      required: true,
      min: 0,
    },

    packageCount: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },

    pickupAt: {
      type: Date,
    },

    deliveredAt: {
      type: Date,
    },

    estimatedDeliveryDate: {
      type: Date,
    },

    courierReference: {
      type: String,
      trim: true,
      maxlength: 150,
    },

    courierResponse: {
      type: Schema.Types.Mixed,
    },

    trackingHistory: {
      type: [shipmentTrackingHistorySchema],
      default: [],
    },

    lastSyncedAt: {
      type: Date,
    },

    failureReason: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  },
);

/**
 * One shipment per order.
 *
 * This is the database-level safeguard against
 * concurrent shipment assignment for the same order.
 */
shipmentSchema.index({ order: 1 }, { unique: true });

/**
 * Useful for courier operational queries such as:
 * - shipments by courier and status
 */
shipmentSchema.index({
  courierProvider: 1,
  status: 1,
});

/**
 * Useful for shipment operational dashboards.
 */
shipmentSchema.index({
  status: 1,
  createdAt: -1,
});

/**
 * Courier tracking numbers are expected to be unique
 * within a courier provider.
 *
 * Sparse allows multiple shipments to exist without
 * a tracking number while they are still pending.
 */
shipmentSchema.index(
  {
    courierProvider: 1,
    trackingNumber: 1,
  },
  {
    unique: true,
    sparse: true,
  },
);

export const Shipment = models.Shipment || model('Shipment', shipmentSchema);
