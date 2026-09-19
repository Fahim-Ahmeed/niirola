import type { Request, Response } from 'express';
import mongoose from 'mongoose';

import {
  createShippingZoneLocationRule,
  deleteShippingZoneLocationRule,
  getShippingZoneLocationRuleById,
  getShippingZoneLocationRules,
  moveShippingZoneLocationRule,
  toggleShippingZoneLocationRule,
  updateShippingZoneLocationRule,
} from '../services/shipping-zone-location-rule.service';

import {
  createShippingZoneLocationRuleSchema,
  getShippingZoneLocationRulesSchema,
  moveShippingZoneLocationRuleSchema,
  toggleShippingZoneLocationRuleSchema,
  updateShippingZoneLocationRuleSchema,
} from '../validators/shipping-zone-location-rule.validators';

/*
 * ============================================================
 * PARAM HELPERS
 * ============================================================
 */

const getRuleId = (req: Request): string => {
  const { ruleId } = req.params;

  if (typeof ruleId !== 'string' || !ruleId.trim()) {
    throw new Error('INVALID_SHIPPING_ZONE_LOCATION_RULE_ID');
  }

  return ruleId;
};

/*
 * ============================================================
 * CREATE
 * ============================================================
 */

export const createShippingZoneLocationRuleController = async (req: Request, res: Response) => {
  const input = createShippingZoneLocationRuleSchema.parse(req.body);

  const rule = await createShippingZoneLocationRule(input);

  return res.status(201).json({
    success: true,
    data: rule,
  });
};

/*
 * ============================================================
 * GET ALL
 * ============================================================
 */

export const getShippingZoneLocationRulesController = async (req: Request, res: Response) => {
  const input = getShippingZoneLocationRulesSchema.parse({
    shippingZoneId:
      typeof req.query.shippingZoneId === 'string' ? req.query.shippingZoneId : undefined,

    locationType: typeof req.query.locationType === 'string' ? req.query.locationType : undefined,

    includeInactive:
      req.query.includeInactive === 'true'
        ? true
        : req.query.includeInactive === 'false'
          ? false
          : undefined,
  });

  const rules = await getShippingZoneLocationRules(input);

  return res.status(200).json({
    success: true,
    data: rules,
  });
};

/*
 * ============================================================
 * GET BY ID
 * ============================================================
 */

export const getShippingZoneLocationRuleByIdController = async (req: Request, res: Response) => {
  const rule = await getShippingZoneLocationRuleById(getRuleId(req));

  return res.status(200).json({
    success: true,
    data: rule,
  });
};

/*
 * ============================================================
 * UPDATE
 * ============================================================
 */

export const updateShippingZoneLocationRuleController = async (req: Request, res: Response) => {
  const input = updateShippingZoneLocationRuleSchema.parse(req.body);

  const rule = await updateShippingZoneLocationRule(getRuleId(req), input);

  return res.status(200).json({
    success: true,
    data: rule,
  });
};

/*
 * ============================================================
 * DELETE / DEACTIVATE
 * ============================================================
 */

export const deleteShippingZoneLocationRuleController = async (req: Request, res: Response) => {
  const result = await deleteShippingZoneLocationRule(getRuleId(req));

  return res.status(200).json({
    success: true,
    data: result,
  });
};

/*
 * ============================================================
 * TOGGLE STATUS
 * ============================================================
 */

export const toggleShippingZoneLocationRuleController = async (req: Request, res: Response) => {
  const input = toggleShippingZoneLocationRuleSchema.parse(req.body);

  const rule = await toggleShippingZoneLocationRule(getRuleId(req), input.isActive);

  return res.status(200).json({
    success: true,
    data: rule,
  });
};

/*
 * ============================================================
 * MOVE LOCATION
 *
 * Important:
 * Changing shipping zone is intentionally handled by this
 * dedicated endpoint so the old assignment remains in history.
 * ============================================================
 */

export const moveShippingZoneLocationRuleController = async (req: Request, res: Response) => {
  const ruleId = getRuleId(req);

  const input = moveShippingZoneLocationRuleSchema.parse(req.body);

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const result = await moveShippingZoneLocationRule(ruleId, input.targetShippingZoneId, session);

    await session.commitTransaction();

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
};
