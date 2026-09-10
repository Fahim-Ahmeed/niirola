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
  {
    timestamps: true,
  },
);

/* -------------------------------------------------------------------------- */
/*                                   Indexes                                  */
/* -------------------------------------------------------------------------- */

/**
 * A district name only needs to be unique inside its division.
 *
 * Example:
 * Dhaka → Dhaka
 * Chattogram → Chattogram
 *
 * The same name can technically exist under another division.
 */
districtSchema.index(
  { division: 1, name: 1 },
  {
    unique: true,
  },
);

/**
 * District code is unique globally.
 */
districtSchema.index(
  { code: 1 },
  {
    unique: true,
  },
);

/**
 * Optimized for cascading dropdown:
 *
 * Division → active districts → sorted by name
 */
districtSchema.index({
  division: 1,
  isActive: 1,
  name: 1,
});

/* -------------------------------------------------------------------------- */
/*                                    Model                                   */
/* -------------------------------------------------------------------------- */

export const District = models.District || model('District', districtSchema);
