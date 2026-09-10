import { model, models, Schema } from 'mongoose';

const divisionSchema = new Schema(
  {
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

divisionSchema.index(
  { name: 1 },
  {
    unique: true,
  },
);

divisionSchema.index(
  { code: 1 },
  {
    unique: true,
  },
);

divisionSchema.index({
  isActive: 1,
  name: 1,
});

/* -------------------------------------------------------------------------- */
/*                                    Model                                   */
/* -------------------------------------------------------------------------- */

export const Division = models.Division || model('Division', divisionSchema);
