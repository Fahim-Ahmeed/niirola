import mongoose, { Document, Model } from 'mongoose';

export type UserRole = 'customer' | 'admin';

export type ProfileImageSource = 'google' | 'uploaded' | 'default';

export interface IUser extends Document {
  name: string;
  email: string;

  // Authentication
  password?: string;
  googleId?: string;

  // Authorization
  role: UserRole;

  // Profile
  profileImage?: {
    mediaId?: mongoose.Types.ObjectId;
    url: string;
    publicId?: string;
    source: ProfileImageSource;
  };

  // Account status
  isEmailVerified: boolean;
  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new mongoose.Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    // ------------------------------------
    // Authentication
    // ------------------------------------

    password: {
      type: String,
      required: false,
      select: false,
    },

    googleId: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },

    // ------------------------------------
    // Authorization
    // ------------------------------------

    role: {
      type: String,
      enum: ['customer', 'admin'],
      default: 'customer',
      required: true,
    },

    // ------------------------------------
    // Profile
    // ------------------------------------

    profileImage: {
      mediaId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Media',
      },

      url: {
        type: String,
        trim: true,
      },

      publicId: {
        type: String,
        trim: true,
      },

      source: {
        type: String,
        enum: ['google', 'uploaded', 'default'],
      },
    },

    // ------------------------------------
    // Account Status
    // ------------------------------------

    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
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
 *
 * Used by Media deletion protection to quickly determine
 * whether a Media document is currently being used as a
 * user's profile image.
 */
userSchema.index({
  'profileImage.mediaId': 1,
});

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', userSchema);

export { User };

export default User;
