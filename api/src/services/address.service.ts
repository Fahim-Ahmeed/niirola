import { Types } from 'mongoose';

import { Address, Area, District, Division, Upazila, User } from '../models';

import { CreateAddressInput, UpdateAddressInput } from '../validators/address.validators';

/* -------------------------------------------------------------------------- */
/*                              Common Helpers                                */
/* -------------------------------------------------------------------------- */

const validateObjectId = (id: string, fieldName: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error(`INVALID_${fieldName.toUpperCase()}_ID`);
  }
};

/* -------------------------------------------------------------------------- */
/*                          Resolved Location Data                             */
/* -------------------------------------------------------------------------- */

interface ResolvedLocation {
  division: {
    _id: Types.ObjectId;
    name: string;
  };

  district: {
    _id: Types.ObjectId;
    name: string;
  };

  parentLocation: {
    _id: Types.ObjectId;
    name: string;
    type: 'UPAZILA' | 'THANA';
  };

  area: {
    _id: Types.ObjectId;
    name: string;
  } | null;
}

/* -------------------------------------------------------------------------- */
/*                         Location Hierarchy Resolver                         */
/* -------------------------------------------------------------------------- */

/**
 * Resolve and validate the complete customer address hierarchy.
 *
 * Customer provides:
 *
 *   district
 *      ↓
 *   parentLocation
 *      ├── UPAZILA → area required
 *      └── THANA   → area not allowed
 *
 * Division is NOT provided by the customer.
 *
 * The backend resolves Division from the selected District.
 *
 * This keeps the frontend contract simple while ensuring
 * the stored address always contains the authoritative
 * Division snapshot.
 */
const resolveLocationHierarchy = async (
  districtId: string,
  parentLocationId: string,
  areaId?: string,
): Promise<ResolvedLocation> => {
  validateObjectId(districtId, 'district');

  validateObjectId(parentLocationId, 'parent_location');

  if (areaId !== undefined) {
    validateObjectId(areaId, 'area');
  }

  /* ------------------------------------------------------------------------ */
  /*                                District                                  */
  /* ------------------------------------------------------------------------ */

  const district = await District.findOne({
    _id: districtId,
    isActive: true,
  }).lean();

  if (!district) {
    throw new Error('DISTRICT_NOT_FOUND');
  }

  /* ------------------------------------------------------------------------ */
  /*                                Division                                  */
  /* ------------------------------------------------------------------------ */

  /**
   * Division is resolved from the District.
   *
   * Never trust a Division ID coming from the
   * customer frontend.
   */
  const division = await Division.findOne({
    _id: district.division,
    isActive: true,
  }).lean();

  if (!division) {
    throw new Error('DIVISION_NOT_FOUND');
  }

  /* ------------------------------------------------------------------------ */
  /*                            Parent Location                               */
  /* ------------------------------------------------------------------------ */

  const parentLocation = await Upazila.findOne({
    _id: parentLocationId,
    district: district._id,
    type: {
      $in: ['UPAZILA', 'THANA'],
    },
    isActive: true,
  }).lean();

  if (!parentLocation) {
    throw new Error('PARENT_LOCATION_NOT_FOUND');
  }

  /* ------------------------------------------------------------------------ */
  /*                              UPAZILA Rules                               */
  /* ------------------------------------------------------------------------ */

  if (parentLocation.type === 'UPAZILA') {
    /**
     * An UPAZILA address must have an Area.
     */
    if (!areaId) {
      throw new Error('AREA_REQUIRED_FOR_UPAZILA');
    }

    const area = await Area.findOne({
      _id: areaId,
      parentLocation: parentLocation._id,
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

      parentLocation: {
        _id: parentLocation._id,
        name: parentLocation.name,
        type: parentLocation.type,
      },

      area: {
        _id: area._id,
        name: area.name,
      },
    };
  }

  /* ------------------------------------------------------------------------ */
  /*                              THANA Rules                                 */
  /* ------------------------------------------------------------------------ */

  /**
   * We currently do not have authoritative
   * Thana → Area data.
   *
   * Therefore Area must not be supplied for
   * a THANA address.
   */


 if (areaId !== undefined && areaId !== null) {
  throw new Error('AREA_NOT_ALLOWED_FOR_THANA');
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

    parentLocation: {
      _id: parentLocation._id,
      name: parentLocation.name,
      type: parentLocation.type,
    },

    area: null,
  };
};

/* -------------------------------------------------------------------------- */
/*                              Create Address                                */
/* -------------------------------------------------------------------------- */

export const createAddress = async (userId: string, data: CreateAddressInput) => {
  validateObjectId(userId, 'user');

  const user = await User.findById(userId).select('email').lean();

  if (!user) {
    throw new Error('USER_NOT_FOUND');
  }

  /*
   * Division is intentionally NOT passed here.
   *
   * Backend resolves Division from District.
   */
  const location = await resolveLocationHierarchy(data.district, data.parentLocation, data.area);

  /* ------------------------------------------------------------------------ */
  /*                            Default Address                               */
  /* ------------------------------------------------------------------------ */

  const addressCount = await Address.countDocuments({
    user: userId,
  });

  /**
   * The first address of a user is always
   * the default address.
   */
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

  /* ------------------------------------------------------------------------ */
  /*                              Create Address                              */
  /* ------------------------------------------------------------------------ */

  const address = await Address.create({
    user: userId,

    firstName: data.firstName,
    lastName: data.lastName,
    email: user.email,
    phone: data.phone,

    /*
     * Authoritative location snapshot.
     */
    division: location.division._id,
    divisionName: location.division.name,

    district: location.district._id,
    districtName: location.district.name,

    parentLocation: location.parentLocation._id,

    parentLocationType: location.parentLocation.type,

    parentLocationName: location.parentLocation.name,

    area: location.area?._id ?? null,
    areaName: location.area?.name ?? null,

    addressLine: data.addressLine,

    postalCode: data.postalCode,

    label: data.label,

    isDefault,
  });

  return address;
};

/* -------------------------------------------------------------------------- */
/*                              Get Addresses                                 */
/* -------------------------------------------------------------------------- */

export const getAddresses = async (userId: string) => {
  validateObjectId(userId, 'user');

  return Address.find({
    user: userId,
  }).sort({
    isDefault: -1,
    createdAt: -1,
  });
};

/* -------------------------------------------------------------------------- */
/*                            Get Address By ID                               */
/* -------------------------------------------------------------------------- */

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

/* -------------------------------------------------------------------------- */
/*                              Update Address                                */
/* -------------------------------------------------------------------------- */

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

  /* ------------------------------------------------------------------------ */
  /*                          Location Validation                             */
  /* ------------------------------------------------------------------------ */

  const locationChanged =
    data.district !== undefined || data.parentLocation !== undefined || data.area !== undefined;

  /**
   * Location is treated as one logical hierarchy.
   *
   * Unlike the old implementation, Division is
   * never required from the client.
   *
   * If any location field changes, we construct
   * the effective hierarchy using:
   *
   *   incoming value → existing value
   *
   * This allows PATCH semantics for non-location
   * fields while still validating the complete
   * location hierarchy whenever location changes.
   */
  if (locationChanged) {
    const districtId = data.district ?? address.district.toString();

  const parentLocationId =
    data.parentLocation ?? address.parentLocation.toString();

  let areaId: string | undefined;

  const parentLocationChanged =
    data.parentLocation !== undefined &&
    data.parentLocation !== address.parentLocation.toString();

  if (data.area !== undefined) {
    /*
     * Explicitly supplied Area.
     */
    areaId = data.area;
  } else if (
    !parentLocationChanged &&
    address.area &&
    address.parentLocationType === 'UPAZILA'
  ) {
    /*
     * Preserve the existing Area only when the
     * parent location itself has not changed.
     *
     * If parentLocation changes, do not carry the
     * old Area into the new hierarchy.
     */
    areaId = address.area.toString();
  }

    const location = await resolveLocationHierarchy(districtId, parentLocationId, areaId);

    /* ---------------------------------------------------------------------- */
    /*                         Apply Location Snapshot                         */
    /* ---------------------------------------------------------------------- */

    address.division = location.division._id;

    address.divisionName = location.division.name;

    address.district = location.district._id;

    address.districtName = location.district.name;

    address.parentLocation = location.parentLocation._id;

    address.parentLocationType = location.parentLocation.type;

    address.parentLocationName = location.parentLocation.name;

    address.area = location.area?._id ?? null;

    address.areaName = location.area?.name ?? null;
  }

  /* ------------------------------------------------------------------------ */
  /*                              Default State                               */
  /* ------------------------------------------------------------------------ */

  if (data.isDefault === true) {
    await Address.updateMany(
      {
        user: userId,
        _id: {
          $ne: addressId,
        },
        isDefault: true,
      },
      {
        $set: {
          isDefault: false,
        },
      },
    );
  }

  /**
   * A user's current default address cannot
   * be explicitly changed to non-default.
   *
   * Another address must become default first.
   */
  if (data.isDefault === false && address.isDefault) {
    throw new Error('DEFAULT_ADDRESS_REQUIRED');
  }

  /* ------------------------------------------------------------------------ */
  /*                              Contact Fields                              */
  /* ------------------------------------------------------------------------ */

  if (data.firstName !== undefined) {
    address.firstName = data.firstName;
  }

  if (data.lastName !== undefined) {
    address.lastName = data.lastName;
  }

  if (data.phone !== undefined) {
    address.phone = data.phone;
  }

  /* ------------------------------------------------------------------------ */
  /*                              Address Fields                              */
  /* ------------------------------------------------------------------------ */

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

  /* ------------------------------------------------------------------------ */
  /*                                  Save                                    */
  /* ------------------------------------------------------------------------ */

  await address.save();

  return address;
};

/* -------------------------------------------------------------------------- */
/*                              Delete Address                                */
/* -------------------------------------------------------------------------- */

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

  /**
   * If the deleted address was the default,
   * promote the most recently created
   * remaining address.
   */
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

/* -------------------------------------------------------------------------- */
/*                            Set Default Address                             */
/* -------------------------------------------------------------------------- */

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
