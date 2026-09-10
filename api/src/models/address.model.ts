import { model, models, Schema, Types } from 'mongoose';

const addressSchema = new Schema(
  {
    user: {
      type: Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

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

    upazila: {
      type: Types.ObjectId,
      ref: 'Upazila',
      required: true,
      index: true,
    },

    upazilaName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    area: {
      type: Types.ObjectId,
      ref: 'Area',
      required: true,
      index: true,
    },

    areaName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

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

addressSchema.index({ user: 1, isDefault: -1 });
addressSchema.index({ user: 1, createdAt: -1 });

export const Address = models.Address || model('Address', addressSchema);
