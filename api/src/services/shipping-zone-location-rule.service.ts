import { ClientSession, Types } from 'mongoose';

import { District, ShippingZone, ShippingZoneLocationRule, Upazila } from '../models';

import type { ShippingZoneLocationType } from '../models/shipping-zone-location-rule.model';

import type { ShippingZoneType } from './shipping.service';

/*
 * ============================================================
 * TYPES
 * ============================================================
 */

export interface CreateShippingZoneLocationRuleInput {
  shippingZoneId: string;
  locationType: ShippingZoneLocationType;
  locationId: string;
  isActive?: boolean;
}

export interface UpdateShippingZoneLocationRuleInput {
  shippingZoneId?: string;
  locationType?: ShippingZoneLocationType;
  locationId?: string;
  isActive?: boolean;
}

export interface ResolveShippingZoneByLocationInput {
  districtId: string;
  parentLocationId?: string | null;
  parentLocationType?: 'UPAZILA' | 'THANA' | null;
}

export interface ResolvedShippingZoneLocation {
  zoneType: ShippingZoneType;

  shippingZoneId: Types.ObjectId;

  /*
   * Default classifications do not have a DB rule.
   */
  ruleId: Types.ObjectId | null;

  locationType: ShippingZoneLocationType;

  locationId: Types.ObjectId;

  source: 'DISTRICT' | 'UPAZILA' | 'THANA' | 'DEFAULT';

  precedence:
    'EXACT_PARENT_LOCATION' | 'DISTRICT_FALLBACK' | 'DEFAULT_DHAKA_THANA' | 'DEFAULT_OUTSIDE_DHAKA';
}

/*
 * ============================================================
 * VALIDATION
 * ============================================================
 */

const validateObjectId = (value: string, field: string) => {
  if (!Types.ObjectId.isValid(value)) {
    throw new Error(`INVALID_${field.toUpperCase()}_ID`);
  }
};

/*
 * ============================================================
 * VALIDATE LOCATION REFERENCE
 * ============================================================
 */

const validateLocationReference = async (
  locationType: ShippingZoneLocationType,
  locationId: string,
  session?: ClientSession,
) => {
  validateObjectId(locationId, 'location');

  const objectId = new Types.ObjectId(locationId);

  if (locationType === 'DISTRICT') {
    const district = await District.findOne({
      _id: objectId,
      isActive: true,
    })
      .session(session ?? null)
      .lean();

    if (!district) {
      throw new Error('DISTRICT_NOT_FOUND');
    }

    return {
      locationId: objectId,
      locationModel: 'District' as const,
      districtId: district._id,
    };
  }

  const expectedType = locationType === 'UPAZILA' ? 'UPAZILA' : 'THANA';

  const upazila = await Upazila.findOne({
    _id: objectId,
    type: expectedType,
    isActive: true,
  })
    .session(session ?? null)
    .lean();

  if (!upazila) {
    throw new Error(locationType === 'UPAZILA' ? 'UPAZILA_NOT_FOUND' : 'THANA_NOT_FOUND');
  }

  return {
    locationId: objectId,
    locationModel: 'Upazila' as const,
    districtId: upazila.district,
  };
};

/*
 * ============================================================
 * VALIDATE SHIPPING ZONE
 * ============================================================
 */

const validateShippingZone = async (shippingZoneId: string, session?: ClientSession) => {
  validateObjectId(shippingZoneId, 'shipping zone');

  const zone = await ShippingZone.findOne({
    _id: shippingZoneId,
    isActive: true,
  })
    .session(session ?? null)
    .lean();

  if (!zone) {
    throw new Error('SHIPPING_ZONE_NOT_FOUND');
  }

  return zone;
};

/*
 * ============================================================
 * FIND ACTIVE LOCATION RULE
 * ============================================================
 */

const findActiveLocationRule = async (
  locationType: ShippingZoneLocationType,
  locationId: string,
  session?: ClientSession,
  excludeRuleId?: string,
) => {
  validateObjectId(locationId, 'location');

  const filter: Record<string, unknown> = {
    locationType,
    location: new Types.ObjectId(locationId),
    isActive: true,
  };

  if (excludeRuleId) {
    validateObjectId(excludeRuleId, 'shipping zone location rule');

    filter._id = {
      $ne: new Types.ObjectId(excludeRuleId),
    };
  }

  return ShippingZoneLocationRule.findOne(filter)
    .session(session ?? null)
    .lean();
};

/*
 * ============================================================
 * CREATE
 * ============================================================
 */

export const createShippingZoneLocationRule = async (
  input: CreateShippingZoneLocationRuleInput,
  session?: ClientSession,
) => {
  const zone = await validateShippingZone(input.shippingZoneId, session);

  const location = await validateLocationReference(input.locationType, input.locationId, session);

  /*
   * Same location + same zone must not have
   * duplicate rules, even if the old rule is inactive.
   */
  const duplicateRule = await ShippingZoneLocationRule.findOne({
    shippingZone: zone._id,
    locationType: input.locationType,
    location: location.locationId,
  })
    .session(session ?? null)
    .lean();

  if (duplicateRule) {
    throw new Error('SHIPPING_ZONE_LOCATION_RULE_ALREADY_EXISTS');
  }

  /*
   * Active location can belong to only one zone.
   */
  if (input.isActive !== false) {
    const conflictingRule = await findActiveLocationRule(
      input.locationType,
      input.locationId,
      session,
    );

    if (conflictingRule) {
      throw new Error('LOCATION_ALREADY_ASSIGNED_TO_SHIPPING_ZONE');
    }
  }

  const rule = new ShippingZoneLocationRule({
    shippingZone: zone._id,
    locationType: input.locationType,
    location: location.locationId,
    locationModel: location.locationModel,
    isActive: input.isActive ?? true,
  });

  await rule.save({
    session,
  });

  return rule.toObject();
};

/*
 * ============================================================
 * GET ALL RULES
 * ============================================================
 */

export const getShippingZoneLocationRules = async (
  options?: {
    shippingZoneId?: string;
    locationType?: ShippingZoneLocationType;
    includeInactive?: boolean;
  },
  session?: ClientSession,
) => {
  const filter: Record<string, unknown> = {};

  if (options?.shippingZoneId) {
    validateObjectId(options.shippingZoneId, 'shipping zone');

    filter.shippingZone = new Types.ObjectId(options.shippingZoneId);
  }

  if (options?.locationType) {
    filter.locationType = options.locationType;
  }

  if (!options?.includeInactive) {
    filter.isActive = true;
  }

  return ShippingZoneLocationRule.find(filter)
    .populate({
      path: 'shippingZone',
      select: 'name type deliveryCharge estimatedDelivery isActive',
    })
    .populate({
      path: 'location',
      select: 'name code type district division isActive',
    })
    .sort({
      locationType: 1,
      createdAt: 1,
    })
    .session(session ?? null)
    .lean();
};

/*
 * ============================================================
 * GET BY ID
 * ============================================================
 */

export const getShippingZoneLocationRuleById = async (ruleId: string, session?: ClientSession) => {
  validateObjectId(ruleId, 'shipping zone location rule');

  const rule = await ShippingZoneLocationRule.findById(ruleId)
    .populate({
      path: 'shippingZone',
      select: 'name type deliveryCharge estimatedDelivery isActive',
    })
    .populate({
      path: 'location',
      select: 'name code type district division isActive',
    })
    .session(session ?? null)
    .lean();

  if (!rule) {
    throw new Error('SHIPPING_ZONE_LOCATION_RULE_NOT_FOUND');
  }

  return rule;
};

/*
 * ============================================================
 * UPDATE
 * ============================================================
 *
 * IMPORTANT:
 *
 * Changing shippingZoneId is intentionally NOT supported here.
 *
 * Zone movement must use:
 *
 * PATCH /:ruleId/move
 *
 * so assignment history remains intact.
 * ============================================================
 */

export const updateShippingZoneLocationRule = async (
  ruleId: string,
  input: UpdateShippingZoneLocationRuleInput,
  session?: ClientSession,
) => {
  validateObjectId(ruleId, 'shipping zone location rule');

  const rule = await ShippingZoneLocationRule.findById(ruleId).session(session ?? null);

  if (!rule) {
    throw new Error('SHIPPING_ZONE_LOCATION_RULE_NOT_FOUND');
  }

  /*
   * ----------------------------------------------------------
   * Shipping zone cannot be changed through generic update.
   * ----------------------------------------------------------
   */

  if (input.shippingZoneId && input.shippingZoneId !== rule.shippingZone.toString()) {
    throw new Error('USE_MOVE_ENDPOINT_TO_CHANGE_SHIPPING_ZONE');
  }

  const nextLocationType = input.locationType ?? rule.locationType;

  const nextLocationId = input.locationId ?? rule.location.toString();

  const nextIsActive = input.isActive ?? rule.isActive;

  /*
   * The shipping zone remains unchanged.
   */
  const zone = await validateShippingZone(rule.shippingZone.toString(), session);

  const location = await validateLocationReference(nextLocationType, nextLocationId, session);

  const sameAssignment =
    rule.locationType === nextLocationType &&
    rule.location.toString() === location.locationId.toString();

  /*
   * Prevent duplicate historical rule for the same
   * location + zone combination.
   */
  if (!sameAssignment) {
    const duplicateRule = await ShippingZoneLocationRule.findOne({
      _id: {
        $ne: rule._id,
      },
      shippingZone: zone._id,
      locationType: nextLocationType,
      location: location.locationId,
    })
      .session(session ?? null)
      .lean();

    if (duplicateRule) {
      throw new Error('SHIPPING_ZONE_LOCATION_RULE_ALREADY_EXISTS');
    }
  }

  /*
   * Only one active rule can own a location.
   */
  if (nextIsActive) {
    const conflictingRule = await findActiveLocationRule(
      nextLocationType,
      nextLocationId,
      session,
      ruleId,
    );

    if (conflictingRule) {
      throw new Error('LOCATION_ALREADY_ASSIGNED_TO_SHIPPING_ZONE');
    }
  }

  rule.locationType = nextLocationType;
  rule.location = location.locationId;
  rule.locationModel = location.locationModel;
  rule.isActive = nextIsActive;

  await rule.save({
    session,
  });

  return rule.toObject();
};

/*
 * ============================================================
 * MOVE LOCATION TO ANOTHER SHIPPING ZONE
 * ============================================================
 *
 * Example:
 *
 * Savar UPAZILA
 * OUTSIDE_DHAKA
 *      ↓
 * DHAKA_SUBURBAN
 *
 * History is preserved.
 *
 * Case 1:
 * Target zone has no historical rule
 * -----------------------------------
 * old rule → inactive
 * new rule → active
 *
 * Case 2:
 * Target zone already has an inactive historical rule
 * ----------------------------------------------------
 * old rule → inactive
 * target historical rule → active
 *
 * Reusing the historical target rule prevents duplicate
 * assignment records and respects the unique historical
 * assignment constraint.
 *
 * The caller MUST provide an active MongoDB session.
 * ============================================================
 */

export const moveShippingZoneLocationRule = async (
  ruleId: string,
  targetShippingZoneId: string,
  session: ClientSession,
) => {
  validateObjectId(ruleId, 'shipping zone location rule');

  validateObjectId(targetShippingZoneId, 'shipping zone');

  const rule = await ShippingZoneLocationRule.findById(ruleId).session(session);

  if (!rule) {
    throw new Error('SHIPPING_ZONE_LOCATION_RULE_NOT_FOUND');
  }

  if (!rule.isActive) {
    throw new Error('SHIPPING_ZONE_LOCATION_RULE_INACTIVE');
  }

  const targetZone = await validateShippingZone(targetShippingZoneId, session);

  /*
   * Cannot move to the same shipping zone.
   */
  if (rule.shippingZone.toString() === targetZone._id.toString()) {
    throw new Error('LOCATION_ALREADY_ASSIGNED_TO_SHIPPING_ZONE');
  }

  /*
   * ----------------------------------------------------------
   * 1. Check whether another ACTIVE rule already owns
   *    this location.
   * ----------------------------------------------------------
   *
   * The current rule is excluded because it is the source
   * rule and is currently active.
   */
  const conflictingRule = await findActiveLocationRule(
    rule.locationType,
    rule.location.toString(),
    session,
    ruleId,
  );

  if (conflictingRule) {
    throw new Error('LOCATION_ALREADY_ASSIGNED_TO_SHIPPING_ZONE');
  }

  /*
   * ----------------------------------------------------------
   * 2. Look for an existing historical rule in the target
   *    shipping zone.
   * ----------------------------------------------------------
   *
   * This is important when a location has previously been
   * assigned to the target zone.
   *
   * Example:
   *
   * Savar
   * OUTSIDE_DHAKA      → ACTIVE
   * DHAKA_SUBURBAN     → INACTIVE
   *
   * In this case we reactivate the historical target rule
   * instead of creating a new document.
   */
  const historicalTargetRule = await ShippingZoneLocationRule.findOne({
    shippingZone: targetZone._id,
    locationType: rule.locationType,
    location: rule.location,
    isActive: false,
  }).session(session);

  /*
   * ----------------------------------------------------------
   * 3. Deactivate the source rule.
   * ----------------------------------------------------------
   */
  rule.isActive = false;

  await rule.save({
    session,
  });

  /*
   * ----------------------------------------------------------
   * 4A. Target historical rule exists
   * ----------------------------------------------------------
   *
   * Reactivate it.
   */
  if (historicalTargetRule) {
    historicalTargetRule.isActive = true;

    /*
     * Keep the original location model and assignment
     * history intact.
     */
    await historicalTargetRule.save({
      session,
    });

    return {
      previousRule: rule.toObject(),
      newRule: historicalTargetRule.toObject(),
    };
  }

  /*
   * ----------------------------------------------------------
   * 4B. No historical target rule exists
   * ----------------------------------------------------------
   *
   * Create a new active assignment.
   */
  const newRule = new ShippingZoneLocationRule({
    shippingZone: targetZone._id,
    locationType: rule.locationType,
    location: rule.location,
    locationModel: rule.locationModel,
    isActive: true,
  });

  await newRule.save({
    session,
  });

  return {
    previousRule: rule.toObject(),
    newRule: newRule.toObject(),
  };
};

/*
 * ============================================================
 * DELETE
 * ============================================================
 *
 * Delete means deactivate.
 *
 * The document remains in the database so assignment
 * history is preserved.
 * ============================================================
 */

export const deleteShippingZoneLocationRule = async (ruleId: string, session?: ClientSession) => {
  validateObjectId(ruleId, 'shipping zone location rule');

  const rule = await ShippingZoneLocationRule.findById(ruleId).session(session ?? null);

  if (!rule) {
    throw new Error('SHIPPING_ZONE_LOCATION_RULE_NOT_FOUND');
  }

  if (rule.isActive) {
    rule.isActive = false;

    await rule.save({
      session,
    });
  }

  return {
    success: true,
    deletedRuleId: rule._id.toString(),
  };
};

/*
 * ============================================================
 * TOGGLE ACTIVE STATUS
 * ============================================================
 */

export const toggleShippingZoneLocationRule = async (
  ruleId: string,
  isActive: boolean,
  session?: ClientSession,
) => {
  validateObjectId(ruleId, 'shipping zone location rule');

  const rule = await ShippingZoneLocationRule.findById(ruleId).session(session ?? null);

  if (!rule) {
    throw new Error('SHIPPING_ZONE_LOCATION_RULE_NOT_FOUND');
  }

  if (isActive) {
    const conflictingRule = await findActiveLocationRule(
      rule.locationType,
      rule.location.toString(),
      session,
      ruleId,
    );

    if (conflictingRule) {
      throw new Error('LOCATION_ALREADY_ASSIGNED_TO_SHIPPING_ZONE');
    }

    const zone = await ShippingZone.findOne({
      _id: rule.shippingZone,
      isActive: true,
    })
      .session(session ?? null)
      .lean();

    if (!zone) {
      throw new Error('SHIPPING_ZONE_NOT_FOUND');
    }
  }

  rule.isActive = isActive;

  await rule.save({
    session,
  });

  return rule.toObject();
};

/*
 * ============================================================
 * RESOLVE SHIPPING ZONE BY ADDRESS LOCATION
 * ============================================================
 *
 * FINAL PRECEDENCE
 *
 * 1. Explicit UPAZILA / THANA rule
 * 2. Explicit DISTRICT rule
 * 3. Dhaka District + THANA → INSIDE_DHAKA
 * 4. Everything else → OUTSIDE_DHAKA
 *
 * IMPORTANT:
 *
 * Niirola customer-facing shipping zones are completely
 * independent from courier/provider operational zones.
 *
 * No Pathao / Steadfast API is called here.
 * ============================================================
 */

export const resolveShippingZoneByAddressLocation = async (
  input: ResolveShippingZoneByLocationInput,
  session?: ClientSession,
): Promise<ResolvedShippingZoneLocation> => {
  validateObjectId(input.districtId, 'district');

  const districtId = new Types.ObjectId(input.districtId);

  /*
   * --------------------------------------------------------
   * 1. Validate district
   * --------------------------------------------------------
   */

  const district = await District.findOne({
    _id: districtId,
    isActive: true,
  })
    .session(session ?? null)
    .lean();

  if (!district) {
    throw new Error('DISTRICT_NOT_FOUND');
  }

  /*
   * --------------------------------------------------------
   * 2. Exact UPAZILA / THANA override
   * --------------------------------------------------------
   */

  let parentLocationId: Types.ObjectId | null = null;

  if (input.parentLocationId && input.parentLocationType) {
    validateObjectId(input.parentLocationId, 'parent location');

    parentLocationId = new Types.ObjectId(input.parentLocationId);

    const parentLocation = await Upazila.findOne({
      _id: parentLocationId,
      district: districtId,
      type: input.parentLocationType,
      isActive: true,
    })
      .session(session ?? null)
      .lean();

    if (!parentLocation) {
      throw new Error('PARENT_LOCATION_NOT_FOUND');
    }

    const locationType: ShippingZoneLocationType = input.parentLocationType;

    const exactRule = await ShippingZoneLocationRule.findOne({
      locationType,
      location: parentLocationId,
      isActive: true,
    })
      .populate({
        path: 'shippingZone',
        select: '_id type isActive',
      })
      .session(session ?? null)
      .lean();

    if (exactRule) {
      const zone = exactRule.shippingZone as unknown as {
        _id: Types.ObjectId;
        type: ShippingZoneType;
        isActive: boolean;
      };

      if (!zone?.isActive) {
        throw new Error('SHIPPING_ZONE_NOT_FOUND');
      }

      return {
        zoneType: zone.type,
        shippingZoneId: zone._id,
        ruleId: exactRule._id,
        locationType,
        locationId: parentLocationId,
        source: input.parentLocationType,
        precedence: 'EXACT_PARENT_LOCATION',
      };
    }
  }

  /*
   * --------------------------------------------------------
   * 3. Explicit DISTRICT override
   * --------------------------------------------------------
   *
   * IMPORTANT:
   *
   * This must be checked AFTER exact parent rule but
   * BEFORE any default classification.
   *
   * Therefore a district-level rule applies to all
   * parent locations under that district unless an
   * exact parent rule overrides it.
   */

  const districtRule = await ShippingZoneLocationRule.findOne({
    locationType: 'DISTRICT',
    location: districtId,
    isActive: true,
  })
    .populate({
      path: 'shippingZone',
      select: '_id type isActive',
    })
    .session(session ?? null)
    .lean();

  if (districtRule) {
    const zone = districtRule.shippingZone as unknown as {
      _id: Types.ObjectId;
      type: ShippingZoneType;
      isActive: boolean;
    };

    if (!zone?.isActive) {
      throw new Error('SHIPPING_ZONE_NOT_FOUND');
    }

    return {
      zoneType: zone.type,
      shippingZoneId: zone._id,
      ruleId: districtRule._id,
      locationType: 'DISTRICT',
      locationId: districtId,
      source: 'DISTRICT',
      precedence: 'DISTRICT_FALLBACK',
    };
  }

  /*
   * --------------------------------------------------------
   * 4. Default Dhaka THANA classification
   * --------------------------------------------------------
   *
   * Only THANA under Dhaka District gets automatic
   * INSIDE_DHAKA classification.
   *
   * Stable Bangladesh district code:
   * BD3026 = Dhaka District
   */

  if (input.parentLocationType === 'THANA' && district.code === 'BD3026') {
    const zone = await ShippingZone.findOne({
      type: 'INSIDE_DHAKA',
      isActive: true,
    })
      .session(session ?? null)
      .lean();

    if (!zone) {
      throw new Error('SHIPPING_ZONE_NOT_FOUND');
    }

    return {
      zoneType: zone.type,
      shippingZoneId: zone._id,
      ruleId: null,
      locationType: 'THANA',
      locationId: parentLocationId!,
      source: 'DEFAULT',
      precedence: 'DEFAULT_DHAKA_THANA',
    };
  }

  /*
   * --------------------------------------------------------
   * 5. Default OUTSIDE_DHAKA
   * --------------------------------------------------------
   */

  const outsideDhakaZone = await ShippingZone.findOne({
    type: 'OUTSIDE_DHAKA',
    isActive: true,
  })
    .session(session ?? null)
    .lean();

  if (!outsideDhakaZone) {
    throw new Error('SHIPPING_ZONE_NOT_FOUND');
  }

  /*
   * If a parent location exists, return that location
   * as the resolved location.
   *
   * Otherwise the district itself is the resolved level.
   */

  if (parentLocationId && input.parentLocationType) {
    return {
      zoneType: outsideDhakaZone.type,
      shippingZoneId: outsideDhakaZone._id,
      ruleId: null,
      locationType: input.parentLocationType,
      locationId: parentLocationId,
      source: 'DEFAULT',
      precedence: 'DEFAULT_OUTSIDE_DHAKA',
    };
  }

  return {
    zoneType: outsideDhakaZone.type,
    shippingZoneId: outsideDhakaZone._id,
    ruleId: null,
    locationType: 'DISTRICT',
    locationId: districtId,
    source: 'DEFAULT',
    precedence: 'DEFAULT_OUTSIDE_DHAKA',
  };
};
