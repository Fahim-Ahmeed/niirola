import { Schema, model, type Document, type Types } from 'mongoose';

export type MediaResourceType = 'image' | 'video';

export type MediaFolder =
  | 'niirola/products'
  | 'niirola/product-variants'
  | 'niirola/categories'
  | 'niirola/brands'
  | 'niirola/banners'
  | 'niirola/reviews'
  | 'niirola/users'
  | 'niirola/content';

export interface IMedia extends Document {
  publicId: string;
  secureUrl: string;
  resourceType: MediaResourceType;
  format: string;
  width?: number;
  height?: number;
  bytes: number;
  folder: MediaFolder;
  altText?: string;
  uploadedBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const mediaSchema = new Schema<IMedia>(
  {
    publicId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    secureUrl: {
      type: String,
      required: true,
      trim: true,
    },

    resourceType: {
      type: String,
      enum: ['image', 'video'],
      required: true,
      default: 'image',
    },

    format: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    width: {
      type: Number,
      min: 0,
    },

    height: {
      type: Number,
      min: 0,
    },

    bytes: {
      type: Number,
      required: true,
      min: 0,
    },

    folder: {
      type: String,
      enum: [
        'niirola/products',
        'niirola/product-variants',
        'niirola/categories',
        'niirola/brands',
        'niirola/banners',
        'niirola/reviews',
        'niirola/users',
        'niirola/content',
      ],
      required: true,
      index: true,
    },

    altText: {
      type: String,
      trim: true,
      maxlength: 200,
    },

    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

/*
 * Media Library listing
 * Example:
 *   folder + newest first
 */
mediaSchema.index({
  folder: 1,
  createdAt: -1,
});

/*
 * Product / Variant media validation
 * Example:
 *   folder + resourceType
 */
mediaSchema.index({
  folder: 1,
  resourceType: 1,
});

export const Media = model<IMedia>('Media', mediaSchema);
