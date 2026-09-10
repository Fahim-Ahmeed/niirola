import { model, Schema, Types } from 'mongoose';

const shippingRateSchema = new Schema(
  {
    courierProvider: {
      type: Types.ObjectId,
      ref: 'CourierProvider',
      required: true,
      index: true,
    },

    shippingZone: {
      type: Types.ObjectId,
      ref: 'ShippingZone',
      required: true,
      index: true,
    },

    minWeight: {
      type: Number,
      required: true,
      min: 0,
    },

    maxWeight: {
      type: Number,
      required: true,
      min: 0,
    },

    baseCost: {
      type: Number,
      required: true,
      min: 0,
    },

    additionalWeightStep: {
      type: Number,
      min: 1,
    },

    additionalWeightCost: {
      type: Number,
      min: 0,
    },

    codFeePercent: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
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

/**
 * Weight range validation
 *
 * maxWeight must be greater than minWeight.
 */
shippingRateSchema.path('maxWeight').validate({
  validator: function (value: number) {
    const minWeight = this.get('minWeight');

    return typeof minWeight === 'number' && value > minWeight;
  },

  message: 'Maximum weight must be greater than minimum weight',
});

/**
 * Additional weight configuration validation
 *
 * additionalWeightStep and additionalWeightCost
 * must either both exist or both be omitted.
 */
shippingRateSchema.path('additionalWeightStep').validate({
  validator: function (value: number | undefined) {
    const additionalWeightCost = this.get('additionalWeightCost');

    const hasStep = value !== undefined && value !== null;

    const hasCost = additionalWeightCost !== undefined && additionalWeightCost !== null;

    return hasStep === hasCost;
  },

  message: 'Additional weight step and cost must be provided together',
});

shippingRateSchema.path('additionalWeightCost').validate({
  validator: function (value: number | undefined) {
    const additionalWeightStep = this.get('additionalWeightStep');

    const hasCost = value !== undefined && value !== null;

    const hasStep = additionalWeightStep !== undefined && additionalWeightStep !== null;

    return hasStep === hasCost;
  },

  message: 'Additional weight step and cost must be provided together',
});

/**
 * Indexes
 */
shippingRateSchema.index({
  courierProvider: 1,
  shippingZone: 1,
  isActive: 1,
});

shippingRateSchema.index({
  shippingZone: 1,
  minWeight: 1,
  maxWeight: 1,
});

shippingRateSchema.index({
  courierProvider: 1,
  shippingZone: 1,
  minWeight: 1,
  maxWeight: 1,
});

export const ShippingRate = model('ShippingRate', shippingRateSchema);
