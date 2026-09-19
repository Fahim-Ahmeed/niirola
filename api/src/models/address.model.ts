import { model, models, Schema, Types } from 'mongoose';

const addressSchema = new Schema(
  {
    user: {
      type: Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    /* ---------------------------------------------------------------------- */
    /*                              Contact                                   */
    /* ---------------------------------------------------------------------- */

    firstName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    lastName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 255,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },

    /* ---------------------------------------------------------------------- */
    /*                           Canonical Location                            */
    /* ---------------------------------------------------------------------- */

    division: {
      type: Types.ObjectId,
      ref: 'Division',
      required: true,
      index: true,
    },

    divisionName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    district: {
      type: Types.ObjectId,
      ref: 'District',
      required: true,
      index: true,
    },

    districtName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    /**
     * Customer-selectable parent location.
     *
     * The referenced Upazila document can represent:
     *
     * - UPAZILA
     * - THANA
     */
    parentLocation: {
      type: Types.ObjectId,
      ref: 'Upazila',
      required: true,
      index: true,
    },

    parentLocationType: {
      type: String,
      enum: ['UPAZILA', 'THANA'],
      required: true,
      index: true,
    },

    parentLocationName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    area: {
      type: Types.ObjectId,
      ref: 'Area',
      default: null,
      index: true,
    },

    areaName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: null,
    },

    /* ---------------------------------------------------------------------- */
    /*                              Address                                   */
    /* ---------------------------------------------------------------------- */

    addressLine: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    postalCode: {
      type: String,
      trim: true,
      maxlength: 20,
    },

    /* ---------------------------------------------------------------------- */
    /*                                Meta                                    */
    /* ---------------------------------------------------------------------- */

    label: {
      type: String,
      enum: ['Home', 'Office', 'Other'],
      required: true,
    },

    isDefault: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

/* -------------------------------------------------------------------------- */
/*                                  Indexes                                   */
/* -------------------------------------------------------------------------- */

addressSchema.index({
  user: 1,
  isDefault: -1,
});

addressSchema.index({
  user: 1,
  createdAt: -1,
});

addressSchema.index({
  user: 1,
  parentLocation: 1,
});

addressSchema.index({
  user: 1,
  area: 1,
});

export const Address = models.Address || model('Address', addressSchema);
