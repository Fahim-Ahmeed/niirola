import { Router } from 'express';

import {
  getAreasController,
  getDistrictsController,
  getDivisionsController,
  getUpazilasController,
} from '../controllers/location.controller';

import {
  getAreasQuerySchema,
  getDistrictsQuerySchema,
  getUpazilasQuerySchema,
} from '../validators/location.validators';

import { validate } from '../middlewares/validate.middleware';

const router = Router();

/**
 * GET /locations/divisions
 *
 * Returns all active divisions.
 */
router.get('/divisions', getDivisionsController);

/**
 * GET /locations/districts?divisionId=<divisionId>
 *
 * Returns all active districts under a division.
 */
router.get('/districts', validate(getDistrictsQuerySchema, 'query'), getDistrictsController);
/**
 * GET /locations/upazilas?districtId=<districtId>
 *
 * Returns all active upazilas under a district.
 */
router.get('/upazilas', validate(getUpazilasQuerySchema, 'query'), getUpazilasController);
/**
 * GET /locations/areas?upazilaId=<upazilaId>
 *
 * Returns all active areas under an upazila.
 */
router.get('/areas', validate(getAreasQuerySchema, 'query'), getAreasController);
export default router;
