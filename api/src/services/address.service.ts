import { Types } from 'mongoose';

import { Address, User } from '../models';

import { CreateAddressInput, UpdateAddressInput } from '../validators/address.validators';

export const createAddress = async (userId: string, data: CreateAddressInput) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  const user = await User.findById(userId).select('email');

  if (!user) {
    throw new Error('USER_NOT_FOUND');
  }

  const addressCount = await Address.countDocuments({ user: userId });

  const isDefault = addressCount === 0 ? true : (data.isDefault ?? false);

  if (isDefault) {
    await Address.updateMany({ user: userId, isDefault: true }, { $set: { isDefault: false } });
  }

  const address = await Address.create({
    user: userId,
    firstName: data.firstName,
    lastName: data.lastName,
    email: user.email,
    phone: data.phone,
    division: data.division,
    district: data.district,
    area: data.area,
    addressLine: data.addressLine,
    postalCode: data.postalCode,
    label: data.label,
    isDefault,
  });

  return address;
};

export const getAddresses = async (userId: string) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  return Address.find({ user: userId }).sort({
    isDefault: -1,
    createdAt: -1,
  });
};

export const getAddressById = async (userId: string, addressId: string) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  if (!Types.ObjectId.isValid(addressId)) {
    throw new Error('INVALID_ADDRESS_ID');
  }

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
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  if (!Types.ObjectId.isValid(addressId)) {
    throw new Error('INVALID_ADDRESS_ID');
  }

  const address = await Address.findOne({
    _id: addressId,
    user: userId,
  });

  if (!address) {
    throw new Error('ADDRESS_NOT_FOUND');
  }

  if (data.isDefault === true) {
    await Address.updateMany(
      {
        user: userId,
        _id: { $ne: addressId },
        isDefault: true,
      },
      { $set: { isDefault: false } },
    );
  }
  if (data.isDefault === false && address.isDefault) {
    throw new Error('DEFAULT_ADDRESS_REQUIRED');
  }
  Object.assign(address, data);

  await address.save();

  return address;
};

export const deleteAddress = async (userId: string, addressId: string) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  if (!Types.ObjectId.isValid(addressId)) {
    throw new Error('INVALID_ADDRESS_ID');
  }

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
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  if (!Types.ObjectId.isValid(addressId)) {
    throw new Error('INVALID_ADDRESS_ID');
  }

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
    { $set: { isDefault: false } },
  );

  address.isDefault = true;

  await address.save();

  return address;
};
