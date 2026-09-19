import { model, models, Schema, Types } from 'mongoose';

const urbanLocalitySchema = new Schema(
  {
    district: {
      type: Types.ObjectId,
      ref: 'District',
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    code: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      maxlength: 30,
    },

    type: {
      type: String,
      enum: ['CITY_CORPORATION', 'PAURASHAVA'],
      required: true,
      index: true,
    },

    /**
     * Only applicable to PAURASHAVA.
     *
     * A = A-Class
     * B = B-Class
     * C = C-Class
     */
    paurashavaClass: {
      type: String,
      enum: ['A', 'B', 'C'],
      default: null,
    },

    isActive: {
      type: Boolean,
      required: true,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

urbanLocalitySchema.index({ district: 1, name: 1 }, { unique: true });

urbanLocalitySchema.index({ code: 1 }, { unique: true });

urbanLocalitySchema.index({
  district: 1,
  type: 1,
  isActive: 1,
  name: 1,
});

urbanLocalitySchema.index({
  type: 1,
  paurashavaClass: 1,
  isActive: 1,
});

export const UrbanLocality = models.UrbanLocality || model('UrbanLocality', urbanLocalitySchema);
