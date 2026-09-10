import { Types } from 'mongoose';

import { Area, District, Division, Upazila } from '../models';

/* -------------------------------------------------------------------------- */
/*                              Helper Functions                              */
/* -------------------------------------------------------------------------- */

const validateObjectId = (id: string, fieldName: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error(`INVALID_${fieldName.toUpperCase()}_ID`);
  }
};

/* -------------------------------------------------------------------------- */
/*                              Get Divisions                                 */
/* -------------------------------------------------------------------------- */

export const getDivisions = async () => {
  return Division.find({
    isActive: true,
  })
    .sort({
      name: 1,
    })
    .lean();
};

/* -------------------------------------------------------------------------- */
/*                         Get Districts By Division                          */
/* -------------------------------------------------------------------------- */

export const getDistrictsByDivision = async (divisionId: string) => {
  validateObjectId(divisionId, 'division');

  /*
   * Verify that the parent division exists and is active.
   */
  const division = await Division.findOne({
    _id: divisionId,
    isActive: true,
  }).lean();

  if (!division) {
    throw new Error('DIVISION_NOT_FOUND');
  }

  return District.find({
    division: division._id,
    isActive: true,
  })
    .sort({
      name: 1,
    })
    .lean();
};

/* -------------------------------------------------------------------------- */
/*                          Get Upazilas By District                          */
/* -------------------------------------------------------------------------- */

export const getUpazilasByDistrict = async (districtId: string) => {
  validateObjectId(districtId, 'district');

  /*
   * Verify that the parent district exists and is active.
   */
  const district = await District.findOne({
    _id: districtId,
    isActive: true,
  }).lean();

  if (!district) {
    throw new Error('DISTRICT_NOT_FOUND');
  }

  /*
   * Also make sure the parent division is still active.
   */
  const division = await Division.findOne({
    _id: district.division,
    isActive: true,
  }).lean();

  if (!division) {
    throw new Error('PARENT_DIVISION_INACTIVE');
  }

  return Upazila.find({
    district: district._id,
    isActive: true,
  })
    .sort({
      name: 1,
    })
    .lean();
};

/* -------------------------------------------------------------------------- */
/*                            Get Areas By Upazila                            */
/* -------------------------------------------------------------------------- */

export const getAreasByUpazila = async (upazilaId: string) => {
  validateObjectId(upazilaId, 'upazila');

  /*
   * Verify that the parent Upazila exists and is active.
   */
  const upazila = await Upazila.findOne({
    _id: upazilaId,
    isActive: true,
  }).lean();

  if (!upazila) {
    throw new Error('UPAZILA_NOT_FOUND');
  }

  /*
   * Verify the parent district is active.
   */
  const district = await District.findOne({
    _id: upazila.district,
    isActive: true,
  }).lean();

  if (!district) {
    throw new Error('PARENT_DISTRICT_INACTIVE');
  }

  /*
   * Verify the top-level division is also active.
   */
  const division = await Division.findOne({
    _id: district.division,
    isActive: true,
  }).lean();

  if (!division) {
    throw new Error('PARENT_DIVISION_INACTIVE');
  }

  return Area.find({
    upazila: upazila._id,
    isActive: true,
  })
    .sort({
      name: 1,
    })
    .lean();
};
