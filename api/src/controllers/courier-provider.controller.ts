import { Request, Response } from 'express';

import {
  courierProviderIdValidator,
  createCourierProviderValidator,
  toggleCourierProviderStatusValidator,
  updateCourierCredentialsValidator,
  updateCourierProviderValidator,
} from '../validators/courier-provider.validators';

import {
  createCourierProvider,
  deleteCourierProvider,
  getActiveCourierProviders,
  getAllCourierProviders,
  getCourierProviderById,
  getCourierProviderCredentials,
  toggleCourierProviderStatus,
  updateCourierProvider,
  updateCourierProviderCredentials,
} from '../services/courier-provider.service';

import { maskApiConfig } from '../utils/secret-mask';

/**
 * Create Courier Provider
 */
export const createCourierProviderController = async (req: Request, res: Response) => {
  const data = createCourierProviderValidator.parse(req.body);

  const courierProvider = await createCourierProvider(data);

  res.status(201).json({
    success: true,
    message: 'Courier provider created successfully',
    data: courierProvider,
  });
};

/**
 * Get All Courier Providers
 */
export const getAllCourierProvidersController = async (req: Request, res: Response) => {
  const { isActive } = req.query;

  let parsedIsActive: boolean | undefined;

  if (isActive !== undefined) {
    if (isActive !== 'true' && isActive !== 'false') {
      throw new Error('isActive must be true or false');
    }

    parsedIsActive = isActive === 'true';
  }

  const courierProviders = await getAllCourierProviders({
    isActive: parsedIsActive,
  });

  res.status(200).json({
    success: true,
    message: 'Courier providers fetched successfully',
    data: courierProviders,
  });
};

/**
 * Get Active Courier Providers
 *
 * Used by courier selection logic.
 */
export const getActiveCourierProvidersController = async (_req: Request, res: Response) => {
  const courierProviders = await getActiveCourierProviders();

  res.status(200).json({
    success: true,
    message: 'Active courier providers fetched successfully',
    data: courierProviders,
  });
};

/**
 * Get Courier Provider by ID
 */
export const getCourierProviderByIdController = async (req: Request, res: Response) => {
  const { id } = courierProviderIdValidator.parse(req.params);

  const courierProvider = await getCourierProviderById(id);

  res.status(200).json({
    success: true,
    message: 'Courier provider fetched successfully',
    data: courierProvider,
  });
};

/**
 * Update Courier Provider
 */
export const updateCourierProviderController = async (req: Request, res: Response) => {
  const { id } = courierProviderIdValidator.parse(req.params);

  const data = updateCourierProviderValidator.parse(req.body);

  const courierProvider = await updateCourierProvider(id, data);

  res.status(200).json({
    success: true,
    message: 'Courier provider updated successfully',
    data: courierProvider,
  });
};

/**
 * Update Courier Provider Credentials
 *
 * Credentials are handled separately from
 * general provider configuration.
 */
export const updateCourierProviderCredentialsController = async (req: Request, res: Response) => {
  const { id } = courierProviderIdValidator.parse(req.params);

  const data = updateCourierCredentialsValidator.parse(req.body);

  const courierProvider = await updateCourierProviderCredentials(id, data);

  res.status(200).json({
    success: true,
    message: 'Courier provider credentials updated successfully',
    data: courierProvider,
  });
};

/**
 * Toggle Courier Provider Status
 */
export const toggleCourierProviderStatusController = async (req: Request, res: Response) => {
  const { id } = courierProviderIdValidator.parse(req.params);

  const { isActive } = toggleCourierProviderStatusValidator.parse(req.body);

  const courierProvider = await toggleCourierProviderStatus(id, isActive);

  res.status(200).json({
    success: true,
    message: `Courier provider ${isActive ? 'activated' : 'deactivated'} successfully`,
    data: courierProvider,
  });
};

/**
 * Delete Courier Provider
 */
export const deleteCourierProviderController = async (req: Request, res: Response) => {
  const { id } = courierProviderIdValidator.parse(req.params);

  await deleteCourierProvider(id);

  res.status(200).json({
    success: true,
    message: 'Courier provider deleted successfully',
  });
};

/**
 * Get Courier Provider Credentials
 *
 * Internal/admin operation.
 *
 * Secrets are masked in the response.
 */
export const getCourierProviderCredentialsController = async (req: Request, res: Response) => {
  const { id } = courierProviderIdValidator.parse(req.params);

  const courierProvider = await getCourierProviderCredentials(id);

  /*
   * SECURITY:
   *
   * Secrets are never returned in clear text. The response keeps the
   * same shape (provider document with apiConfig) but every secret
   * field (apiKey, apiSecret, password, clientSecret, accessToken) is
   * masked. A masked value means "a secret is saved".
   *
   * Sending a masked value back on PATCH /:id/credentials is ignored,
   * so the stored secret is never overwritten by accident.
   */
  const payload = courierProvider.toObject({ versionKey: false });

  res.status(200).json({
    success: true,
    message: 'Courier provider credentials fetched successfully',
    data: {
      ...payload,
      apiConfig: maskApiConfig(payload.apiConfig as Record<string, unknown> | undefined),
    },
  });
};
