import { Schema, model, type Document, type Types } from 'mongoose';

export interface IMediaFolder extends Document {
  name: string;
  slug: string;
  cloudinaryPath: string;
  description?: string;
  isSystem: boolean;
  isActive: boolean;
  createdBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const mediaFolderSchema = new Schema<IMediaFolder>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },

    cloudinaryPath: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 300,
    },

    isSystem: {
      type: Boolean,
      default: false,
      index: true,
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  },
);

mediaFolderSchema.index({
  isActive: 1,
  createdAt: -1,
});

export const MediaFolder = model<IMediaFolder>('MediaFolder', mediaFolderSchema);
