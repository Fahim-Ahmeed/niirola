import { Request, Response } from 'express';

import {
  getAreasByParentLocation,
  getDistrictLocations,
  getDistrictsByDivision,
  getDivisions,
  getAllDistricts,
  getThanasByDistrict,
  getUpazilasByDistrict,
} from '../services/location.service';

/* -------------------------------------------------------------------------- */
/*                               Divisions                                    */
/* -------------------------------------------------------------------------- */

export const getDivisionsController = async (_req: Request, res: Response) => {
  const divisions = await getDivisions();

  return res.status(200).json({
    success: true,
    data: divisions,
  });
};

/* -------------------------------------------------------------------------- */
/*                                Districts                                   */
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
/*                              Upazilas                                      */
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
/*                                Thanas                                      */
/* -------------------------------------------------------------------------- */

export const getThanasController = async (req: Request, res: Response) => {
  const { districtId } = req.query as {
    districtId: string;
  };

  const thanas = await getThanasByDistrict(districtId);

  return res.status(200).json({
    success: true,
    data: thanas,
  });
};

/* -------------------------------------------------------------------------- */
/*                         Combined District Locations                        */
/* -------------------------------------------------------------------------- */

export const getDistrictLocationsController = async (req: Request, res: Response) => {
  const { districtId } = req.query as {
    districtId: string;
  };

  const locations = await getDistrictLocations(districtId);

  return res.status(200).json({
    success: true,
    data: locations,
  });
};

/* -------------------------------------------------------------------------- */
/*                                  Areas                                     */
/* -------------------------------------------------------------------------- */

export const getAreasController = async (req: Request, res: Response) => {
  const { parentLocationId } = req.query as {
    parentLocationId: string;
  };

  const areas = await getAreasByParentLocation(parentLocationId);

  return res.status(200).json({
    success: true,
    data: areas,
  });
};
/* -------------------------------------------------------------------------- */
/*                         All Active Districts                               */
/* -------------------------------------------------------------------------- */

export const getAllDistrictsController = async (_req: Request, res: Response) => {
  const districts = await getAllDistricts();

  return res.status(200).json({
    success: true,
    data: districts,
  });
};
