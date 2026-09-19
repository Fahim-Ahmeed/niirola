import { model, models, Schema, Types } from 'mongoose';

/*
 * ============================================================
 * SHIPPING ZONE LOCATION RULE
 * ============================================================
 *
 * Maps an authoritative Bangladesh administrative location
 * to Niirola's customer-facing shipping zone.
 *
 * IMPORTANT:
 *
 * This model does NOT contain geographic business logic.
 *
 * Examples:
 *
 * District
 *   → OUTSIDE_DHAKA
 *
 * Upazila
 *   → DHAKA_SUBURBAN
 *
 * Thana
 *   → INSIDE_DHAKA
 *
 * Location classification is configured through data/admin
 * configuration, not hardcoded in application code.
 * ============================================================
 */

export type ShippingZoneLocationType = 'DISTRICT' | 'UPAZILA' | 'THANA';

export type ShippingZoneLocationModel = 'District' | 'Upazila';

const shippingZoneLocationRuleSchema = new Schema(
  {
    /*
     * --------------------------------------------------------
     * SHIPPING ZONE
     * --------------------------------------------------------
     */

    shippingZone: {
      type: Types.ObjectId,
      ref: 'ShippingZone',
      required: true,
      index: true,
    },

    /*
     * --------------------------------------------------------
     * LOCATION TYPE
     * --------------------------------------------------------
     *
     * DISTRICT:
     *   location references District
     *
     * UPAZILA:
     *   location references Upazila where type = UPAZILA
     *
     * THANA:
     *   location references Upazila where type = THANA
     *
     * We intentionally reuse the Upazila collection for
     * THANA because the current canonical model stores both
     * UPAZILA and THANA using the `type` field.
     * --------------------------------------------------------
     */

    locationType: {
      type: String,
      enum: ['DISTRICT', 'UPAZILA', 'THANA'],
      required: true,
      index: true,
    },

    /*
     * --------------------------------------------------------
     * LOCATION
     * --------------------------------------------------------
     *
     * Dynamic reference:
     *
     * DISTRICT → District
     * UPAZILA  → Upazila
     * THANA    → Upazila
     * --------------------------------------------------------
     */

    location: {
      type: Types.ObjectId,
      required: true,
      refPath: 'locationModel',
      index: true,
    },

    /*
     * --------------------------------------------------------
     * LOCATION MODEL
     * --------------------------------------------------------
     *
     * Stored explicitly so Mongoose can resolve `location`
     * through refPath.
     *
     * Application/service validation will ensure that:
     *
     * DISTRICT → District
     * UPAZILA  → Upazila(type=UPAZILA)
     * THANA    → Upazila(type=THANA)
     * --------------------------------------------------------
     */

    locationModel: {
      type: String,
      enum: ['District', 'Upazila'],
      required: true,
    },

    /*
     * --------------------------------------------------------
     * ACTIVE STATUS
     * --------------------------------------------------------
     *
     * Allows an admin to temporarily disable a rule without
     * deleting its configuration/history.
     * --------------------------------------------------------
     */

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

/*
 * ============================================================
 * INDEXES
 * ============================================================
 */

/*
 * Prevent duplicate configuration of the same location
 * inside the same shipping zone.
 *
 * Example:
 *
 * Savar → DHAKA_SUBURBAN
 * Savar → DHAKA_SUBURBAN
 *
 * second rule is rejected.
 */
shippingZoneLocationRuleSchema.index(
  {
    shippingZone: 1,
    locationType: 1,
    location: 1,
  },
  {
    unique: true,
  },
);

/*
 * An active administrative location can belong to only ONE
 * Niirola shipping zone.
 *
 * Example:
 *
 * Savar UPAZILA → DHAKA_SUBURBAN
 *
 * means this must NOT simultaneously exist:
 *
 * Savar UPAZILA → OUTSIDE_DHAKA
 *
 * This is the key integrity rule.
 *
 * Service-level validation should still be used because
 * MongoDB partial unique indexes cannot express every
 * cross-document semantic rule we may eventually need.
 */
shippingZoneLocationRuleSchema.index(
  {
    locationType: 1,
    location: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      isActive: true,
    },
  },
);

/*
 * Useful for resolving all configured locations for a zone.
 */
shippingZoneLocationRuleSchema.index({
  shippingZone: 1,
  isActive: 1,
  locationType: 1,
});

/*
 * Useful for finding active rules by location.
 */
shippingZoneLocationRuleSchema.index({
  locationType: 1,
  location: 1,
  isActive: 1,
});

export const ShippingZoneLocationRule =
  models.ShippingZoneLocationRule ||
  model('ShippingZoneLocationRule', shippingZoneLocationRuleSchema);
