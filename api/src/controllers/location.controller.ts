import { Request, Response } from 'express';

import {
  getAreasByUpazila,
  getDistrictsByDivision,
  getDivisions,
  getUpazilasByDistrict,
} from '../services/location.service';

/* -------------------------------------------------------------------------- */
/*                              Get Divisions                                 */
/* -------------------------------------------------------------------------- */

export const getDivisionsController = async (_req: Request, res: Response) => {
  const divisions = await getDivisions();

  return res.status(200).json({
    success: true,
    data: divisions,
  });
};

/* -------------------------------------------------------------------------- */
/*                         Get Districts By Division                          */
/* -------------------------------------------------------------------------- */

export const getDistrictsController = async (req: Request, res: Response) => {
  const { divisionId } = req.query as {
    divisionId: string;
  };

  const districts = await getDistrictsByDivision(divisionId);

  return res.status(200).json({
    success: true,
    data: districts,
  });
};

/* -------------------------------------------------------------------------- */
/*                          Get Upazilas By District                          */
/* -------------------------------------------------------------------------- */

export const getUpazilasController = async (req: Request, res: Response) => {
  const { districtId } = req.query as {
    districtId: string;
  };

  const upazilas = await getUpazilasByDistrict(districtId);

  return res.status(200).json({
    success: true,
    data: upazilas,
  });
};

/* -------------------------------------------------------------------------- */
/*                            Get Areas By Upazila                            */
/* -------------------------------------------------------------------------- */

export const getAreasController = async (req: Request, res: Response) => {
  const { upazilaId } = req.query as {
    upazilaId: string;
  };

  const areas = await getAreasByUpazila(upazilaId);

  return res.status(200).json({
    success: true,
    data: areas,
  });
};
