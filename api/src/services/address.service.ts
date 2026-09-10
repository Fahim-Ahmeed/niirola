import { Types } from 'mongoose';

import { Address, Area, District, Division, Upazila, User } from '../models';

import { CreateAddressInput, UpdateAddressInput } from '../validators/address.validators';

const validateObjectId = (id: string, fieldName: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error(`INVALID_${fieldName.toUpperCase()}_ID`);
  }
};

interface ResolvedLocation {
  division: {
    _id: Types.ObjectId;
    name: string;
  };
  district: {
    _id: Types.ObjectId;
    name: string;
  };
  upazila: {
    _id: Types.ObjectId;
    name: string;
  };
  area: {
    _id: Types.ObjectId;
    name: string;
  };
}

const resolveLocationHierarchy = async (
  divisionId: string,
  districtId: string,
  upazilaId: string,
  areaId: string,
): Promise<ResolvedLocation> => {
  validateObjectId(divisionId, 'division');
  validateObjectId(districtId, 'district');
  validateObjectId(upazilaId, 'upazila');
  validateObjectId(areaId, 'area');

  const division = await Division.findOne({
    _id: divisionId,
    isActive: true,
  }).lean();

  if (!division) {
    throw new Error('DIVISION_NOT_FOUND');
  }

  const district = await District.findOne({
    _id: districtId,
    division: division._id,
    isActive: true,
  }).lean();

  if (!district) {
    throw new Error('DISTRICT_NOT_FOUND');
  }

  const upazila = await Upazila.findOne({
    _id: upazilaId,
    district: district._id,
    isActive: true,
  }).lean();

  if (!upazila) {
    throw new Error('UPAZILA_NOT_FOUND');
  }

  const area = await Area.findOne({
    _id: areaId,
    upazila: upazila._id,
    isActive: true,
  }).lean();

  if (!area) {
    throw new Error('AREA_NOT_FOUND');
  }

  return {
    division: {
      _id: division._id,
      name: division.name,
    },
    district: {
      _id: district._id,
      name: district.name,
    },
    upazila: {
      _id: upazila._id,
      name: upazila.name,
    },
    area: {
      _id: area._id,
      name: area.name,
    },
  };
};

export const createAddress = async (userId: string, data: CreateAddressInput) => {
  validateObjectId(userId, 'user');

  const user = await User.findById(userId).select('email');

  if (!user) {
    throw new Error('USER_NOT_FOUND');
  }

  const location = await resolveLocationHierarchy(
    data.division,
    data.district,
    data.upazila,
    data.area,
  );

  const addressCount = await Address.countDocuments({
    user: userId,
  });

  const isDefault = addressCount === 0 ? true : (data.isDefault ?? false);

  if (isDefault) {
    await Address.updateMany(
      {
        user: userId,
        isDefault: true,
      },
      {
        $set: {
          isDefault: false,
        },
      },
    );
  }

  const address = await Address.create({
    user: userId,

    firstName: data.firstName,
    lastName: data.lastName,
    email: user.email,
    phone: data.phone,

    division: location.division._id,
    divisionName: location.division.name,

    district: location.district._id,
    districtName: location.district.name,

    upazila: location.upazila._id,
    upazilaName: location.upazila.name,

    area: location.area._id,
    areaName: location.area.name,

    addressLine: data.addressLine,
    postalCode: data.postalCode,
    label: data.label,
    isDefault,
  });

  return address;
};

export const getAddresses = async (userId: string) => {
  validateObjectId(userId, 'user');

  return Address.find({
    user: userId,
  }).sort({
    isDefault: -1,
    createdAt: -1,
  });
};

export const getAddressById = async (userId: string, addressId: string) => {
  validateObjectId(userId, 'user');
  validateObjectId(addressId, 'address');

  const address = await Address.findOne({
    _id: addressId,
    user: userId,
  });

  if (!address) {
    throw new Error('ADDRESS_NOT_FOUND');
  }

  return address;
};

export const updateAddress = async (
  userId: string,
  addressId: string,
  data: UpdateAddressInput,
) => {
  validateObjectId(userId, 'user');
  validateObjectId(addressId, 'address');

  const address = await Address.findOne({
    _id: addressId,
    user: userId,
  });

  if (!address) {
    throw new Error('ADDRESS_NOT_FOUND');
  }

  const locationChanged =
    data.division !== undefined ||
    data.district !== undefined ||
    data.upazila !== undefined ||
    data.area !== undefined;

  if (locationChanged) {
    if (
      data.division === undefined ||
      data.district === undefined ||
      data.upazila === undefined ||
      data.area === undefined
    ) {
      throw new Error('COMPLETE_LOCATION_REQUIRED');
    }

    const location = await resolveLocationHierarchy(
      data.division,
      data.district,
      data.upazila,
      data.area,
    );

    address.division = location.division._id;
    address.divisionName = location.division.name;

    address.district = location.district._id;
    address.districtName = location.district.name;

    address.upazila = location.upazila._id;
    address.upazilaName = location.upazila.name;

    address.area = location.area._id;
    address.areaName = location.area.name;
  }

  if (data.isDefault === true) {
    await Address.updateMany(
      {
        user: userId,
        _id: { $ne: addressId },
        isDefault: true,
      },
      {
        $set: {
          isDefault: false,
        },
      },
    );
  }

  if (data.isDefault === false && address.isDefault) {
    throw new Error('DEFAULT_ADDRESS_REQUIRED');
  }

  if (data.firstName !== undefined) {
    address.firstName = data.firstName;
  }

  if (data.lastName !== undefined) {
    address.lastName = data.lastName;
  }

  if (data.phone !== undefined) {
    address.phone = data.phone;
  }

  if (data.addressLine !== undefined) {
    address.addressLine = data.addressLine;
  }

  if (data.postalCode !== undefined) {
    address.postalCode = data.postalCode;
  }

  if (data.label !== undefined) {
    address.label = data.label;
  }

  if (data.isDefault !== undefined) {
    address.isDefault = data.isDefault;
  }

  await address.save();

  return address;
};

export const deleteAddress = async (userId: string, addressId: string) => {
  validateObjectId(userId, 'user');
  validateObjectId(addressId, 'address');

  const address = await Address.findOne({
    _id: addressId,
    user: userId,
  });

  if (!address) {
    throw new Error('ADDRESS_NOT_FOUND');
  }

  const wasDefault = address.isDefault;

  await Address.deleteOne({
    _id: addressId,
    user: userId,
  });

  if (wasDefault) {
    const nextAddress = await Address.findOne({
      user: userId,
    }).sort({
      createdAt: -1,
    });

    if (nextAddress) {
      nextAddress.isDefault = true;
      await nextAddress.save();
    }
  }

  return address;
};

export const setDefaultAddress = async (userId: string, addressId: string) => {
  validateObjectId(userId, 'user');
  validateObjectId(addressId, 'address');

  const address = await Address.findOne({
    _id: addressId,
    user: userId,
  });

  if (!address) {
    throw new Error('ADDRESS_NOT_FOUND');
  }

  await Address.updateMany(
    {
      user: userId,
      isDefault: true,
    },
    {
      $set: {
        isDefault: false,
      },
    },
  );

  address.isDefault = true;

  await address.save();

  return address;
};
