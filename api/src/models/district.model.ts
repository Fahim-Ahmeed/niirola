import { model, models, Schema, Types } from 'mongoose';

const districtSchema = new Schema(
  {
    division: {
      type: Types.ObjectId,
      ref: 'Division',
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    code: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      maxlength: 20,
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true },
);

districtSchema.index({ division: 1, name: 1 }, { unique: true });

districtSchema.index({ code: 1 }, { unique: true });

districtSchema.index({ division: 1, isActive: 1, name: 1 });

export const District = models.District || model('District', districtSchema);
