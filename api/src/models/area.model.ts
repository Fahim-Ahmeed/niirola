import { model, models, Schema, Types } from 'mongoose';

const areaSchema = new Schema(
  {
    /**
     * Area belongs to either:
     *
     * - an administrative Upazila
     * - a Police Thana
     *
     * Both are stored in the Upazila collection and
     * distinguished by Upazila.type.
     */
    parentLocation: {
      type: Types.ObjectId,
      ref: 'Upazila',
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
 * An Area name only needs to be unique inside its parent location.
 *
 * Example:
 *
 * Dhanmondi
 *   └── College Road
 *
 * Mirpur
 *   └── College Road
 *
 * Both are valid because they have different parents.
 */
areaSchema.index(
  { parentLocation: 1, name: 1 },
  {
    unique: true,
  },
);

/**
 * Area code is unique globally.
 */
areaSchema.index(
  { code: 1 },
  {
    unique: true,
  },
);

/**
 * Optimized for cascading dropdown:
 *
 * Parent Location
 *   → active Areas
 *   → sorted by name
 */
areaSchema.index({
  parentLocation: 1,
  isActive: 1,
  name: 1,
});

/* -------------------------------------------------------------------------- */
/*                                    Model                                   */
/* -------------------------------------------------------------------------- */

export const Area = models.Area || model('Area', areaSchema);
