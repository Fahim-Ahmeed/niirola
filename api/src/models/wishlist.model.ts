import { Schema, model, Types } from 'mongoose';

const wishlistSchema = new Schema(
  {
    user: {
      type: Types.ObjectId,
      ref: 'User',
      required: true,
    },

    products: {
      type: [
        {
          type: Types.ObjectId,
          ref: 'Product',
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

wishlistSchema.index({ user: 1 });

export const Wishlist = model('Wishlist', wishlistSchema);
