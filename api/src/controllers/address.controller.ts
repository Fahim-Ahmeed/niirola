import { Request, Response } from 'express';

import {
  createAddress,
  getAddresses,
  getAddressById,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from '../services/address.service';

import { AuthenticatedRequest } from '../middlewares/auth.middleware';

type AddressParams = {
  id: string;
};

export const createAddressController = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.userId;

  const address = await createAddress(userId, req.body);

  res.status(201).json({
    success: true,
    message: 'Address created successfully',
    data: address,
  });
};

export const getAddressesController = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.userId;

  const addresses = await getAddresses(userId);

  res.status(200).json({
    success: true,
    data: addresses,
  });
};

export const getAddressByIdController = async (
  req: AuthenticatedRequest & Request<AddressParams>,
  res: Response,
) => {
  const userId = req.user!.userId;

  const address = await getAddressById(userId, req.params.id);

  res.status(200).json({
    success: true,
    data: address,
  });
};

export const updateAddressController = async (
  req: AuthenticatedRequest & Request<AddressParams>,
  res: Response,
) => {
  const userId = req.user!.userId;

  const address = await updateAddress(userId, req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Address updated successfully',
    data: address,
  });
};

export const deleteAddressController = async (
  req: AuthenticatedRequest & Request<AddressParams>,
  res: Response,
) => {
  const userId = req.user!.userId;

  const address = await deleteAddress(userId, req.params.id);

  res.status(200).json({
    success: true,
    message: 'Address deleted successfully',
    data: address,
  });
};

export const setDefaultAddressController = async (
  req: AuthenticatedRequest & Request<AddressParams>,
  res: Response,
) => {
  const userId = req.user!.userId;

  const address = await setDefaultAddress(userId, req.params.id);

  res.status(200).json({
    success: true,
    message: 'Default address updated successfully',
    data: address,
  });
};
