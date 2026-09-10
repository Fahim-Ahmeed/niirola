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
    order: {
      type: Types.ObjectId,
      ref: 'Order',
      required: true,
      index: true,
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
      index: true,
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

shipmentSchema.index({
  courierProvider: 1,
  status: 1,
});

shipmentSchema.index({
  status: 1,
  createdAt: -1,
});

shipmentSchema.index({
  courierProvider: 1,
  trackingNumber: 1,
});

export const Shipment = models.Shipment || model('Shipment', shipmentSchema);
