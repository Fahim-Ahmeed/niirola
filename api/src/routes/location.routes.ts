import { Router } from 'express';

import {
  getAllDistrictsController,
  getAreasController,
  getDistrictLocationsController,
  getDistrictsController,
  getDivisionsController,
  getThanasController,
  getUpazilasController,
} from '../controllers/location.controller';

import {
  getAreasQuerySchema,
  getDistrictLocationsQuerySchema,
  getDistrictsQuerySchema,
  getThanasQuerySchema,
  getUpazilasQuerySchema,
} from '../validators/location.validators';

import { validate } from '../middlewares/validate.middleware';

const router = Router();

/* -------------------------------------------------------------------------- */
/*                               Divisions                                    */
/* -------------------------------------------------------------------------- */

router.get('/divisions', getDivisionsController);

/* -------------------------------------------------------------------------- */
/*                                Districts                                   */
/* -------------------------------------------------------------------------- */

router.get('/districts', validate(getDistrictsQuerySchema, 'query'), getDistrictsController);

/* -------------------------------------------------------------------------- */
/*                         Combined District Locations                        */
/* -------------------------------------------------------------------------- */

router.get(
  '/district-locations',
  validate(getDistrictLocationsQuerySchema, 'query'),
  getDistrictLocationsController,
);

/* -------------------------------------------------------------------------- */
/*                              Upazilas                                      */
/* -------------------------------------------------------------------------- */

router.get('/upazilas', validate(getUpazilasQuerySchema, 'query'), getUpazilasController);

/* -------------------------------------------------------------------------- */
/*                                Thanas                                      */
/* -------------------------------------------------------------------------- */

router.get('/thanas', validate(getThanasQuerySchema, 'query'), getThanasController);

/* -------------------------------------------------------------------------- */
/*                                  Areas                                     */
/* -------------------------------------------------------------------------- */

router.get('/areas', validate(getAreasQuerySchema, 'query'), getAreasController);

router.get('/districts', getAllDistrictsController);

router.get('/all-districts', getAllDistrictsController);

router.get('/districts', validate(getDistrictsQuerySchema, 'query'), getDistrictsController);
export default router;
