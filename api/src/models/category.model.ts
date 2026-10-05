import { Schema, model, Types } from 'mongoose';

const categoryImageSchema = new Schema(
  {
    mediaId: { type: Types.ObjectId, ref: 'Media', required: true },
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, trim: true },
    alt: { type: String, trim: true },
  },
  { _id: false },
);

const categorySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    image: {
      type: categoryImageSchema,
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    // Merchandising order.
    // Smaller value = higher position.
    sortOrder: {
      type: Number,
      min: 0,
      default: 0,
      index: true,
    },
  },
  { timestamps: true },
);

categorySchema.index({ isActive: 1 });
categorySchema.index({ isActive: 1, sortOrder: 1 });
categorySchema.index({ 'image.mediaId': 1 });

export const Category = model('Category', categorySchema);