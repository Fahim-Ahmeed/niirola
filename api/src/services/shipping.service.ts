import { Types } from 'mongoose';

import { ShippingZone } from '../models';
import {
  CreateShippingZoneInput,
  UpdateShippingZoneInput,
  AddShippingAreaInput,
} from '../validators/shipping.validators';
type ShippingAddressInput = {
  division: string;
  district: string;
  area: string;
};

export const createShippingZone = async (data: CreateShippingZoneInput) => {
  const existingZone = await ShippingZone.findOne({
    type: data.type,
  });

  if (existingZone) {
    throw new Error('SHIPPING_ZONE_ALREADY_EXISTS');
  }

  if (data.type === 'INSIDE_DHAKA') {
    if (data.division?.toLowerCase() !== 'dhaka' || data.district?.toLowerCase() !== 'dhaka') {
      throw new Error('INVALID_INSIDE_DHAKA_LOCATION');
    }

    if (!data.areas || data.areas.length === 0) {
      throw new Error('SHIPPING_AREAS_REQUIRED');
    }
  }

  if (data.type === 'OUTSIDE_DHAKA') {
    if (data.division?.toLowerCase() === 'dhaka' && data.district?.toLowerCase() === 'dhaka') {
      throw new Error('INVALID_OUTSIDE_DHAKA_LOCATION');
    }
  }

  const shippingZone = await ShippingZone.create(data);

  return shippingZone;
};

export const getShippingZones = async () => {
  return ShippingZone.find().sort({
    createdAt: -1,
  });
};

export const getShippingZoneById = async (shippingZoneId: string) => {
  if (!Types.ObjectId.isValid(shippingZoneId)) {
    throw new Error('INVALID_SHIPPING_ZONE_ID');
  }

  const shippingZone = await ShippingZone.findById(shippingZoneId);

  if (!shippingZone) {
    throw new Error('SHIPPING_ZONE_NOT_FOUND');
  }

  return shippingZone;
};

export const updateShippingZone = async (shippingZoneId: string, data: UpdateShippingZoneInput) => {
  if (!Types.ObjectId.isValid(shippingZoneId)) {
    throw new Error('INVALID_SHIPPING_ZONE_ID');
  }

  const shippingZone = await ShippingZone.findById(shippingZoneId);

  if (!shippingZone) {
    throw new Error('SHIPPING_ZONE_NOT_FOUND');
  }

  if (data.type && data.type !== shippingZone.type) {
    const existingZone = await ShippingZone.findOne({
      type: data.type,
      _id: { $ne: shippingZoneId },
    });

    if (existingZone) {
      throw new Error('SHIPPING_ZONE_ALREADY_EXISTS');
    }
  }

  const nextType = data.type ?? shippingZone.type;
  const nextDivision = data.division ?? shippingZone.division;
  const nextDistrict = data.district ?? shippingZone.district;
  const nextAreas = data.areas ?? shippingZone.areas;

  if (nextType === 'INSIDE_DHAKA') {
    if (nextDivision?.toLowerCase() !== 'dhaka' || nextDistrict?.toLowerCase() !== 'dhaka') {
      throw new Error('INVALID_INSIDE_DHAKA_LOCATION');
    }

    if (!nextAreas || nextAreas.length === 0) {
      throw new Error('SHIPPING_AREAS_REQUIRED');
    }
  }

  if (nextType === 'OUTSIDE_DHAKA') {
    if (nextDivision?.toLowerCase() === 'dhaka' && nextDistrict?.toLowerCase() === 'dhaka') {
      throw new Error('INVALID_OUTSIDE_DHAKA_LOCATION');
    }
  }

  Object.assign(shippingZone, data);

  await shippingZone.save();

  return shippingZone;
};

export const deleteShippingZone = async (shippingZoneId: string) => {
  if (!Types.ObjectId.isValid(shippingZoneId)) {
    throw new Error('INVALID_SHIPPING_ZONE_ID');
  }

  const shippingZone = await ShippingZone.findById(shippingZoneId);

  if (!shippingZone) {
    throw new Error('SHIPPING_ZONE_NOT_FOUND');
  }

  await ShippingZone.deleteOne({
    _id: shippingZoneId,
  });

  return shippingZone;
};
export const addShippingArea = async (shippingZoneId: string, area: AddShippingAreaInput) => {
  if (!Types.ObjectId.isValid(shippingZoneId)) {
    throw new Error('INVALID_SHIPPING_ZONE_ID');
  }

  const shippingZone = await ShippingZone.findById(shippingZoneId);

  if (!shippingZone) {
    throw new Error('SHIPPING_ZONE_NOT_FOUND');
  }

  if (shippingZone.type !== 'INSIDE_DHAKA') {
    throw new Error('AREA_MANAGEMENT_ONLY_FOR_INSIDE_DHAKA');
  }

  const normalizedArea = area.area.trim();

  const areaExists = shippingZone.areas.some(
    (existingArea) => existingArea.toLowerCase() === normalizedArea.toLowerCase(),
  );

  if (areaExists) {
    throw new Error('SHIPPING_AREA_ALREADY_EXISTS');
  }

  shippingZone.areas.push(normalizedArea);

  await shippingZone.save();

  return shippingZone;
};
export const removeShippingArea = async (shippingZoneId: string, area: string) => {
  if (!Types.ObjectId.isValid(shippingZoneId)) {
    throw new Error('INVALID_SHIPPING_ZONE_ID');
  }

  const shippingZone = await ShippingZone.findById(shippingZoneId);

  if (!shippingZone) {
    throw new Error('SHIPPING_ZONE_NOT_FOUND');
  }

  if (shippingZone.type !== 'INSIDE_DHAKA') {
    throw new Error('AREA_MANAGEMENT_ONLY_FOR_INSIDE_DHAKA');
  }

  const normalizedArea = area.trim().toLowerCase();

  const areaExists = shippingZone.areas.some(
    (existingArea) => existingArea.toLowerCase() === normalizedArea,
  );

  if (!areaExists) {
    throw new Error('SHIPPING_AREA_NOT_FOUND');
  }

  shippingZone.areas = shippingZone.areas.filter(
    (existingArea) => existingArea.toLowerCase() !== normalizedArea,
  );

  await shippingZone.save();

  return shippingZone;
};

export const resolveShippingZone = async (address: ShippingAddressInput) => {
  const division = address.division.trim().toLowerCase();
  const district = address.district.trim().toLowerCase();
  const area = address.area.trim().toLowerCase();

  const shippingZones = await ShippingZone.find({
    isActive: true,
  });

  for (const zone of shippingZones) {
    if (zone.type === 'INSIDE_DHAKA') {
      const zoneDivision = zone.division?.trim().toLowerCase();
      const zoneDistrict = zone.district?.trim().toLowerCase();

      const areaMatched = zone.areas.some(
        (shippingArea) => shippingArea.trim().toLowerCase() === area,
      );

      if (zoneDivision === division && zoneDistrict === district && areaMatched) {
        return zone;
      }
    }

    if (zone.type === 'OUTSIDE_DHAKA') {
      const isDhaka = division === 'dhaka' && district === 'dhaka';

      if (!isDhaka) {
        return zone;
      }
    }
  }

  throw new Error('SHIPPING_ZONE_NOT_FOUND');
};
