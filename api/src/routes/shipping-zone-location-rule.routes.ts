import { Router } from 'express';

import {
  createShippingZoneLocationRuleController,
  deleteShippingZoneLocationRuleController,
  getShippingZoneLocationRuleByIdController,
  getShippingZoneLocationRulesController,
  moveShippingZoneLocationRuleController,
  toggleShippingZoneLocationRuleController,
  updateShippingZoneLocationRuleController,
} from '../controllers/shipping-zone-location-rule.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';

const router = Router();

/* =========================================================
   ADMIN SHIPPING ZONE LOCATION RULES
   ========================================================= */

router.use(adminAuthMiddleware);

/* ---------------------------------------------------------
   LIST
   GET /shipping-zone-location-rules
   --------------------------------------------------------- */

router.get('/', getShippingZoneLocationRulesController);

/* ---------------------------------------------------------
   CREATE
   POST /shipping-zone-location-rules
   --------------------------------------------------------- */

router.post('/', createShippingZoneLocationRuleController);

/* ---------------------------------------------------------
   GET SINGLE
   GET /shipping-zone-location-rules/:ruleId
   --------------------------------------------------------- */

router.get('/:ruleId', getShippingZoneLocationRuleByIdController);

/* ---------------------------------------------------------
   UPDATE
   PATCH /shipping-zone-location-rules/:ruleId
   --------------------------------------------------------- */

router.patch('/:ruleId', updateShippingZoneLocationRuleController);

/* ---------------------------------------------------------
   MOVE TO ANOTHER SHIPPING ZONE
   PATCH /shipping-zone-location-rules/:ruleId/move
   --------------------------------------------------------- */

router.patch('/:ruleId/move', moveShippingZoneLocationRuleController);

/* ---------------------------------------------------------
   TOGGLE STATUS
   PATCH /shipping-zone-location-rules/:ruleId/status
   --------------------------------------------------------- */

router.patch('/:ruleId/status', toggleShippingZoneLocationRuleController);

/* ---------------------------------------------------------
   DELETE
   DELETE /shipping-zone-location-rules/:ruleId
   --------------------------------------------------------- */

router.delete('/:ruleId', deleteShippingZoneLocationRuleController);

export default router;
