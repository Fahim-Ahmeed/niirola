import mongoose, { Document, Model } from 'mongoose';

export type UserRole = 'customer' | 'admin';
export type AuthProvider = 'local' | 'google';
export type ProfileImageSource = 'google' | 'uploaded' | 'default';

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;

  role: UserRole;
  authProvider: AuthProvider;
  googleId?: string;

  profileImage?: {
    url: string;
    publicId?: string;
    source: ProfileImageSource;
  };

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
    },

    password: {
      type: String,
      required: false,
      select: false,
    },

    role: {
      type: String,
      enum: ['customer', 'admin'],
      default: 'customer',
    },

    authProvider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local',
      required: true,
    },

    googleId: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },

    profileImage: {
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

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', userSchema);

export { User };
export default User;
