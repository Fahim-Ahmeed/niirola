import { Schema, model, Types } from 'mongoose';

/*
 * ============================================================
 * ORDER STATUS
 * ============================================================
 */

export const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/*
 * ============================================================
 * TRACKING UPDATE SOURCE
 * ============================================================
 *
 * SYSTEM   → payment / checkout / automated action
 * ADMIN    → admin manually updated the order
 * CUSTOMER → customer cancelled the order
 */

export const TRACKING_UPDATE_SOURCES = ['SYSTEM', 'ADMIN', 'CUSTOMER'] as const;

export type TrackingUpdateSource = (typeof TRACKING_UPDATE_SOURCES)[number];

/*
 * ============================================================
 * ORDER ITEM
 * ============================================================
 */

const orderItemSchema = new Schema(
  {
    product: {
      type: Types.ObjectId,
      ref: 'Product',
      required: true,
    },

    variant: {
      type: Types.ObjectId,
      ref: 'ProductVariant',
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    sku: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  {
    _id: false,
  },
);

/*
 * ============================================================
 * SHIPPING ADDRESS
 * ============================================================
 */

const shippingAddressSchema = new Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },

    lastName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    division: {
      type: String,
      required: true,
      trim: true,
    },

    district: {
      type: String,
      required: true,
      trim: true,
    },

    area: {
      type: String,
      required: true,
      trim: true,
    },

    addressLine: {
      type: String,
      required: true,
      trim: true,
    },

    postalCode: {
      type: String,
      trim: true,
    },
  },
  {
    _id: false,
  },
);

/*
 * ============================================================
 * TRACKING HISTORY
 * ============================================================
 */

const trackingHistorySchema = new Schema(
  {
    status: {
      type: String,
      enum: ORDER_STATUSES,
      required: true,
    },

    note: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    timestamp: {
      type: Date,
      default: Date.now,
      required: true,
    },

    updatedBy: {
      type: Types.ObjectId,
      ref: 'User',
      default: null,
    },

    source: {
      type: String,
      enum: TRACKING_UPDATE_SOURCES,
      required: true,
      default: 'SYSTEM',
    },
  },
  {
    _id: false,
  },
);

/*
 * ============================================================
 * ORDER
 * ============================================================
 */

const orderSchema = new Schema(
  {
    user: {
      type: Types.ObjectId,
      ref: 'User',
      required: true,
    },

    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (items: unknown[]) => items.length > 0,
        message: 'Order must contain at least one item',
      },
    },

    shippingAddress: {
      type: shippingAddressSchema,
      required: true,
    },

    shippingZone: {
      type: String,
      enum: ['INSIDE_DHAKA', 'OUTSIDE_DHAKA'],
      required: true,
    },

    deliveryCharge: {
      type: Number,
      required: true,
      min: 0,
    },

    estimatedDeliveryDays: {
      type: String,
      required: true,
      trim: true,
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    /*
     * ========================================================
     * CURRENT ORDER STATUS
     * ========================================================
     */

    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'pending',
    },

    /*
     * ========================================================
     * DELIVERY / TRACKING INFORMATION
     * ========================================================
     */

    trackingNumber: {
      type: String,
      trim: true,
      uppercase: true,
      default: null,
    },

    carrier: {
      type: String,
      trim: true,
      default: null,
    },

    estimatedDeliveryDate: {
      type: Date,
      default: null,
    },

    /*
     * ========================================================
     * STATUS HISTORY
     * ========================================================
     */

    trackingHistory: {
      type: [trackingHistorySchema],
      default: [],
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

orderSchema.index({ user: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ trackingNumber: 1 });
orderSchema.index({ createdAt: -1 });

export const Order = model('Order', orderSchema);
