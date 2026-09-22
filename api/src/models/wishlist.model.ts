import { model, models, Schema, Types } from 'mongoose';

const wishlistItemSchema = new Schema(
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
  },
  {
    _id: false,
  },
);

const wishlistSchema = new Schema(
  {
    user: {
      type: Types.ObjectId,
      ref: 'User',
      required: false,
    },

    guestId: {
      type: String,
      required: false,
      trim: true,
    },

    items: {
      type: [wishlistItemSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

/**
 * One wishlist per authenticated user.
 */
wishlistSchema.index(
  { user: 1 },
  {
    unique: true,
    partialFilterExpression: {
      user: { $exists: true },
    },
  },
);

/**
 * One wishlist per guest.
 */
wishlistSchema.index(
  { guestId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      guestId: { $exists: true },
    },
  },
);

export const Wishlist = models.Wishlist || model('Wishlist', wishlistSchema);
