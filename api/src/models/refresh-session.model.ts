import mongoose, { Document, Model } from 'mongoose';

export interface IRefreshSession extends Document {
  user: mongoose.Types.ObjectId;

  tokenHash: string;

  expiresAt: Date;

  revokedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const refreshSessionSchema = new mongoose.Schema<IRefreshSession>(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    tokenHash: {
      type: String,
      required: true,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    revokedAt: {
      type: Date,
      required: false,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

/*
 * Automatically remove expired refresh sessions.
 */
refreshSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const RefreshSession: Model<IRefreshSession> =
  mongoose.models.RefreshSession ||
  mongoose.model<IRefreshSession>('RefreshSession', refreshSessionSchema);

export { RefreshSession };

export default RefreshSession;
