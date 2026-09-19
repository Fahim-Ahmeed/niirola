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
      maxlength: 30,
    },

    type: {
      type: String,
      enum: ['UPAZILA', 'THANA'],
      required: true,
      default: 'UPAZILA',
      index: true,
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
 * An administrative unit name only needs to be unique
 * inside its district and type.
 *
 * This allows the same name to exist as:
 *
 * - an UPAZILA
 * - a THANA
 *
 * inside the same district when necessary.
 */
upazilaSchema.index(
  {
    district: 1,
    type: 1,
    name: 1,
  },
  {
    unique: true,
  },
);

/**
 * Administrative unit code is globally unique.
 */
upazilaSchema.index(
  {
    code: 1,
  },
  {
    unique: true,
  },
);

/**
 * Optimized for cascading dropdown:
 *
 * District
 *   → active administrative units
 *   → sorted by name
 */
upazilaSchema.index({
  district: 1,
  isActive: 1,
  name: 1,
});

/**
 * Optimized for:
 *
 * District
 *   → type
 *   → active units
 *   → sorted by name
 */
upazilaSchema.index({
  district: 1,
  type: 1,
  isActive: 1,
  name: 1,
});

/* -------------------------------------------------------------------------- */
/*                                    Model                                   */
/* -------------------------------------------------------------------------- */

export const Upazila = models.Upazila || model('Upazila', upazilaSchema);
