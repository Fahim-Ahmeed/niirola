import { model, Schema, Types, type InferSchemaType } from 'mongoose';

/* =========================================================
 * ORDER ITEM COMPONENT
 * Used only for BUNDLE order items.
 * Stores immutable component snapshot.
 * ========================================================= */

const orderItemComponentSchema = new Schema(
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

    productName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    variantSku: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 100,
    },

    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    weight: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    _id: false,
  },
);

/* =========================================================
 * ORDER ITEM
 *
 * PRODUCT:
 *   product + variant
 *
 * BUNDLE:
 *   bundle + components[]
 *
 * price = unit selling price of the order item
 * ========================================================= */

const orderItemSchema = new Schema(
  {
    type: {
      type: String,
      enum: ['PRODUCT', 'BUNDLE'],
      required: true,
    },

    product: {
      type: Types.ObjectId,
      ref: 'Product',
    },

    variant: {
      type: Types.ObjectId,
      ref: 'ProductVariant',
    },

    bundle: {
      type: Types.ObjectId,
      ref: 'Bundle',
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    sku: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 100,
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

    components: {
      type: [orderItemComponentSchema],
      default: [],
    },
  },
  {
    _id: false,
  },
);

/* =========================================================
 * SHIPPING ADDRESS SNAPSHOT
 *
 * This is intentionally embedded inside Order.
 *
 * User can later edit/delete their saved address without
 * changing historical order information.
 * ========================================================= */

const shippingAddressSchema = new Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    lastName: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 200,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },

    /*
     * ========================================================
     * CANONICAL LOCATION SNAPSHOT
     * ========================================================
     *
     * Order stores an immutable snapshot of the address
     * used at checkout.
     *
     * Customer address hierarchy:
     *
     * District
     *   └── Upazila → Area
     *   └── Thana
     *
     * Therefore we store the selected parent location
     * generically instead of assuming it is always an Upazila.
     * ========================================================
     */

    division: {
      type: Types.ObjectId,
      required: true,
    },

    divisionName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    district: {
      type: Types.ObjectId,
      required: true,
    },

    districtName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    parentLocation: {
      type: Types.ObjectId,
      required: true,
    },

    parentLocationType: {
      type: String,
      enum: ['UPAZILA', 'THANA'],
      required: true,
    },

    parentLocationName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    /*
     * Area is only applicable to UPAZILA addresses.
     *
     * THANA addresses intentionally store:
     *
     * area: null
     * areaName: null
     */
    area: {
      type: Types.ObjectId,
      ref: 'Area',
      default: null,
    },

    areaName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: null,
    },

    addressLine: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    postalCode: {
      type: String,
      trim: true,
      maxlength: 20,
    },

    latitude: {
      type: Number,
      min: -90,
      max: 90,
    },

    longitude: {
      type: Number,
      min: -180,
      max: 180,
    },
  },
  {
    _id: false,
  },
);

/* =========================================================
 * SHIPPING POLICY SNAPSHOT
 *
 * Stores the exact shipping policy applied when the order
 * was created.
 *
 * Future policy changes must not affect old orders.
 * ========================================================= */

const shippingPolicySnapshotSchema = new Schema(
  {
    /* -----------------------------------------------------
     * FREE DELIVERY SNAPSHOT
     * ----------------------------------------------------- */

    type: {
      type: String,
      enum: ['STANDARD', 'FREE', 'FREE_OVER_THRESHOLD'],
      required: true,
    },

    thresholdAmount: {
      type: Number,
      min: 0,
    },

    customerCharge: {
      type: Number,
      required: true,
      min: 0,
    },

    reason: {
      type: String,
      enum: [
        'STANDARD_RATE',
        'FREE_SHIPPING',
        'ORDER_VALUE_THRESHOLD',
        'PROMOTION',
        'ADMIN_OVERRIDE',
      ],
      required: true,
    },

    /* -----------------------------------------------------
     * COD ADVANCE POLICY SNAPSHOT
     *
     * This stores the policy configuration that was
     * applicable when this order was created.
     *
     * It is intentionally separate from the actual
     * advanceAmount / codAmount stored on the Order.
     * ----------------------------------------------------- */

    codAdvance: {
      enabled: {
        type: Boolean,
        required: true,
        default: false,
      },

      shippingZones: {
        type: [String],
        enum: ['INSIDE_DHAKA', 'DHAKA_SUBURBAN', 'OUTSIDE_DHAKA'],
        default: [],
      },

      type: {
        type: String,
        enum: ['FIXED', 'PERCENTAGE'],
        required: true,
        default: 'FIXED',
      },

      value: {
        type: Number,
        required: true,
        min: 0,
        default: 0,
      },
    },
  },
  {
    _id: false,
  },
);

/* =========================================================
 * ORDER RISK SNAPSHOT
 *
 * Risk engine can later update this object.
 * ========================================================= */

const orderRiskSchema = new Schema(
  {
    level: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      required: true,
      default: 'LOW',
    },

    score: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
      default: 0,
    },

    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REVIEWED', 'BLOCKED'],
      required: true,
      default: 'PENDING',
    },

    reasons: {
      type: [String],
      default: [],
    },

    reviewedBy: {
      type: Types.ObjectId,
      ref: 'User',
    },

    reviewedAt: {
      type: Date,
    },
  },
  {
    _id: false,
  },
);

/* =========================================================
 * ORDER TRACKING HISTORY
 *
 * This tracks ORDER-level status changes.
 *
 * Courier shipment tracking will be handled separately
 * by Shipment.trackingHistory.
 * ========================================================= */

const trackingHistorySchema = new Schema(
  {
    status: {
      type: String,
      required: true,
    },

    source: {
      type: String,
      enum: ['SYSTEM', 'ADMIN', 'CUSTOMER'],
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
    },
  },
  {
    _id: false,
  },
);

/* =========================================================
 * ORDER
 * ========================================================= */

const orderSchema = new Schema(
  {
    /* -----------------------------------------------------
     * CUSTOMER
     * ----------------------------------------------------- */

    user: {
      type: Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    /* -----------------------------------------------------
     * ORDER ITEMS
     * ----------------------------------------------------- */

    items: {
      type: [orderItemSchema],
      required: true,

      validate: {
        validator: (items: unknown[]): boolean => items.length >= 1,
        message: 'Order must contain at least one item',
      },
    },

    /* -----------------------------------------------------
     * SHIPPING
     * ----------------------------------------------------- */

    shippingAddress: {
      type: shippingAddressSchema,
      required: true,
    },

    shippingZone: {
      type: Types.ObjectId,
      ref: 'ShippingZone',
      required: true,
    },

    shippingPolicy: {
      type: shippingPolicySnapshotSchema,
      required: true,
    },

    customerShippingCharge: {
      type: Number,
      required: true,
      min: 0,
    },

    /* -----------------------------------------------------
     * ORDER PRICING
     * ----------------------------------------------------- */

    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },

    discountAmount: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    /* -----------------------------------------------------
     * PAYMENT
     * ----------------------------------------------------- */

    paymentMethod: {
      type: String,
      enum: ['COD', 'SSLCOMMERZ', 'BKASH'],
      required: true,
    },

    /*
     * Amount paid before delivery.
     *
     * For normal COD:
     *   0
     *
     * For COD with advance:
     *   advance payment amount
     *
     * For fully prepaid orders:
     *   totalAmount after successful payment
     */
    advanceAmount: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    /*
     * Total amount already collected from the customer.
     */
    paidAmount: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    /*
     * Amount the courier/customer must pay on delivery.
     *
     * Normal COD:
     *   totalAmount
     *
     * COD with advance:
     *   totalAmount - advanceAmount
     *
     * Fully prepaid:
     *   0
     */
    codAmount: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    /* -----------------------------------------------------
     * ORDER STATUS
     * ----------------------------------------------------- */

    status: {
      type: String,
      enum: [
        'pending',
        'confirmed',
        'processing',
        'shipped',
        'out_for_delivery',
        'delivered',
        'cancelled',
      ],
      required: true,
      default: 'pending',
      index: true,
    },

    /* -----------------------------------------------------
     * RISK
     * ----------------------------------------------------- */

    risk: {
      type: orderRiskSchema,

      default: () => ({
        level: 'LOW',
        score: 0,
        status: 'PENDING',
        reasons: [],
      }),
    },

    /* -----------------------------------------------------
     * ORDER STATUS HISTORY
     * ----------------------------------------------------- */

    trackingHistory: {
      type: [trackingHistorySchema],
      default: [],
    },
  },

  {
    timestamps: true,
  },
);

/* =========================================================
 * INDEXES
 * ========================================================= */

// Customer order listing/filtering
orderSchema.index({
  user: 1,
  status: 1,
});

// Latest orders first
orderSchema.index({
  createdAt: -1,
});

// Admin risk management
orderSchema.index({
  'risk.level': 1,
  'risk.status': 1,
});

/* =========================================================
 * MODEL
 * ========================================================= */

export const Order = model('Order', orderSchema);

/* =========================================================
 * TYPES
 * ========================================================= */

export type OrderDocument = InferSchemaType<typeof orderSchema> & {
  _id: Types.ObjectId;
};
