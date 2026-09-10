import { model, models, Schema, Types } from 'mongoose';

const upazilaSchema = new Schema(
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
 * An Upazila name only needs to be unique inside its district.
 */
upazilaSchema.index(
  { district: 1, name: 1 },
  {
    unique: true,
  },
);

/**
 * Upazila code is unique globally.
 */
upazilaSchema.index(
  { code: 1 },
  {
    unique: true,
  },
);

/**
 * Optimized for cascading dropdown:
 *
 * District → active Upazilas → sorted by name
 */
upazilaSchema.index({
  district: 1,
  isActive: 1,
  name: 1,
});

/* -------------------------------------------------------------------------- */
/*                                    Model                                   */
/* -------------------------------------------------------------------------- */

export const Upazila = models.Upazila || model('Upazila', upazilaSchema);
