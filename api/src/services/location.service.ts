import { Types } from 'mongoose';

import { Area } from '../models/area.model';
import { District } from '../models/district.model';
import { Division } from '../models/division.model';
import { Upazila } from '../models/upazila.model';

const validateObjectId = (value: string, field: string) => {
  if (!Types.ObjectId.isValid(value)) {
    throw new Error(`Invalid ${field} ID`);
  }
};

/* -------------------------------------------------------------------------- */
/*                               Divisions                                    */
/* -------------------------------------------------------------------------- */

export const getDivisions = async () => {
  return Division.find({
    isActive: true,
  })
    .sort({ name: 1 })
    .lean();
};

/* -------------------------------------------------------------------------- */
/*                                Districts                                   */
/* -------------------------------------------------------------------------- */

export const getDistrictsByDivision = async (divisionId: string) => {
  validateObjectId(divisionId, 'division');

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
    .sort({ name: 1 })
    .lean();
};

/* -------------------------------------------------------------------------- */
/*                              Upazilas                                      */
/* -------------------------------------------------------------------------- */

export const getUpazilasByDistrict = async (districtId: string) => {
  validateObjectId(districtId, 'district');

  const district = await District.findOne({
    _id: districtId,
    isActive: true,
  }).lean();

  if (!district) {
    throw new Error('DISTRICT_NOT_FOUND');
  }

  const division = await Division.findOne({
    _id: district.division,
    isActive: true,
  }).lean();

  if (!division) {
    throw new Error('DIVISION_NOT_FOUND');
  }

  return Upazila.find({
    district: district._id,
    type: 'UPAZILA',
    isActive: true,
  })
    .sort({ name: 1 })
    .lean();
};

/* -------------------------------------------------------------------------- */
/*                                Thanas                                      */
/* -------------------------------------------------------------------------- */

export const getThanasByDistrict = async (districtId: string) => {
  validateObjectId(districtId, 'district');

  const district = await District.findOne({
    _id: districtId,
    isActive: true,
  }).lean();

  if (!district) {
    throw new Error('DISTRICT_NOT_FOUND');
  }

  const division = await Division.findOne({
    _id: district.division,
    isActive: true,
  }).lean();

  if (!division) {
    throw new Error('DIVISION_NOT_FOUND');
  }

  return Upazila.find({
    district: district._id,
    type: 'THANA',
    isActive: true,
  })
    .sort({ name: 1 })
    .lean();
};

/* -------------------------------------------------------------------------- */
/*                         Combined District Locations                        */
/* -------------------------------------------------------------------------- */

/**
 * Get all customer-selectable parent locations by district.
 *
 * Returns both:
 *
 * - UPAZILA
 * - THANA
 *
 * The customer UI can use this endpoint to populate
 * the location selector after selecting a district.
 */
export const getDistrictLocations = async (districtId: string) => {
  validateObjectId(districtId, 'district');

  const district = await District.findOne({
    _id: districtId,
    isActive: true,
  }).lean();

  if (!district) {
    throw new Error('DISTRICT_NOT_FOUND');
  }

  const division = await Division.findOne({
    _id: district.division,
    isActive: true,
  }).lean();

  if (!division) {
    throw new Error('DIVISION_NOT_FOUND');
  }

  const locations = await Upazila.find({
    district: district._id,
    type: {
      $in: ['UPAZILA', 'THANA'],
    },
    isActive: true,
  })
    .sort({ type: 1, name: 1 })
    .lean();

  return {
    upazilas: locations.filter((location) => location.type === 'UPAZILA'),

    thanas: locations.filter((location) => location.type === 'THANA'),
  };
};

/* -------------------------------------------------------------------------- */
/*                                  Areas                                     */
/* -------------------------------------------------------------------------- */

/**
 * Get active Areas by their parent location.
 *
 * Parent location can be:
 *
 * - UPAZILA
 * - THANA
 */
export const getAreasByParentLocation = async (parentLocationId: string) => {
  validateObjectId(parentLocationId, 'parent_location');

  const parentLocation = await Upazila.findOne({
    _id: parentLocationId,
    isActive: true,
  }).lean();

  if (!parentLocation) {
    throw new Error('PARENT_LOCATION_NOT_FOUND');
  }

  if (parentLocation.type !== 'UPAZILA' && parentLocation.type !== 'THANA') {
    throw new Error('INVALID_AREA_PARENT_LOCATION_TYPE');
  }

  const district = await District.findOne({
    _id: parentLocation.district,
    isActive: true,
  }).lean();

  if (!district) {
    throw new Error('PARENT_DISTRICT_INACTIVE');
  }

  const division = await Division.findOne({
    _id: district.division,
    isActive: true,
  }).lean();

  if (!division) {
    throw new Error('PARENT_DIVISION_INACTIVE');
  }

  return Area.find({
    parentLocation: parentLocation._id,
    isActive: true,
  })
    .sort({ name: 1 })
    .lean();
};

/* -------------------------------------------------------------------------- */
/*                         Legacy Compatibility Alias                         */
/* -------------------------------------------------------------------------- */

/**
 * Temporary compatibility alias.
 *
 * Existing callers can continue using the old function name
 * while the canonical implementation uses parentLocation.
 */
export const getAreasByUpazila = async (upazilaId: string) => {
  return getAreasByParentLocation(upazilaId);
};
/* -------------------------------------------------------------------------- */
/*                         All Active Districts                               */
/* -------------------------------------------------------------------------- */

/**
 * Get all active districts.
 *
 * Customer address flow starts from District,
 * so division is intentionally not required here.
 */
export const getAllDistricts = async () => {
  return District.find({
    isActive: true,
  })
    .sort({ name: 1 })
    .lean();
};
