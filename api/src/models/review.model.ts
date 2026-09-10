import { Schema, model, Types } from 'mongoose';

/*
 * ============================================================
 * REVIEW STATUS
 * ============================================================
 */

export const REVIEW_STATUSES = ['pending', 'approved', 'rejected'] as const;

export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

/*
 * ============================================================
 * REVIEW IMAGE
 * ============================================================
 *
 * Review images are managed through the Media module.
 * The review only stores the media reference + snapshot data.
 */

const reviewImageSchema = new Schema(
  {
    mediaId: {
      type: Types.ObjectId,
      ref: 'Media',
      required: true,
    },

    url: {
      type: String,
      required: true,
      trim: true,
    },

    publicId: {
      type: String,
      required: true,
      trim: true,
    },

    alt: {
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
 * REVIEW
 * ============================================================
 */

const reviewSchema = new Schema(
  {
    /*
     * ========================================================
     * PRODUCT
     * ========================================================
     */

    product: {
      type: Types.ObjectId,
      ref: 'Product',
      required: true,
    },

    /*
     * ========================================================
     * USER
     * ========================================================
     */

    user: {
      type: Types.ObjectId,
      ref: 'User',
      required: true,
    },

    /*
     * ========================================================
     * ORDER
     * ========================================================
     *
     * The order proves that the customer actually purchased
     * the reviewed product.
     */

    order: {
      type: Types.ObjectId,
      ref: 'Order',
      required: true,
    },

    /*
     * ========================================================
     * RATING
     * ========================================================
     */

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    /*
     * ========================================================
     * COMMENT
     * ========================================================
     */

    comment: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },

    /*
     * ========================================================
     * REVIEW IMAGES
     * ========================================================
     */

    images: {
      type: [reviewImageSchema],
      default: [],
    },

    /*
     * ========================================================
     * MODERATION STATUS
     * ========================================================
     */

    status: {
      type: String,
      enum: REVIEW_STATUSES,
      default: 'pending',
      required: true,
    },

    /*
     * ========================================================
     * VERIFIED PURCHASE
     * ========================================================
     *
     * This value is determined by the backend.
     * It must never come directly from the customer.
     */

    isVerifiedPurchase: {
      type: Boolean,
      default: false,
      required: true,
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
 * One customer can review a product only once.
 */
reviewSchema.index({ user: 1, product: 1 }, { unique: true });

/*
 * Product review listing + newest reviews.
 */
reviewSchema.index({ product: 1, status: 1, createdAt: -1 });

/*
 * Admin filtering by status.
 */
reviewSchema.index({ status: 1, createdAt: -1 });

/*
 * Order lookup / purchase verification.
 */
reviewSchema.index({ order: 1 });

/*
 * ============================================================
 * MODEL
 * ============================================================
 */
reviewSchema.index({
  'images.mediaId': 1,
});
export const Review = model('Review', reviewSchema);
