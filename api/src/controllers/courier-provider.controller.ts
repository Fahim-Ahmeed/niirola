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
 * Get Courier Provider Credential Status
 *
 * Never returns raw credential values to the browser.
 */
export const getCourierProviderCredentialsController = async (req: Request, res: Response) => {
  const { id } = courierProviderIdValidator.parse(req.params);

  const courierProvider = await getCourierProviderCredentials(id);

  const apiConfig = courierProvider.get('apiConfig') as {
    baseUrl?: string;
    environment?: string;
    apiKey?: string;
    apiSecret?: string;
    username?: string;
    password?: string;
    clientId?: string;
    clientSecret?: string;
    accessToken?: string;
    storeId?: string | number;
  };

  res.status(200).json({
    success: true,
    message: 'Courier provider credential status fetched successfully',
    data: {
      baseUrl: apiConfig.baseUrl,
      environment: apiConfig.environment,

      hasApiKey: Boolean(apiConfig.apiKey),
      hasApiSecret: Boolean(apiConfig.apiSecret),
      hasUsername: Boolean(apiConfig.username),
      hasPassword: Boolean(apiConfig.password),
      hasClientId: Boolean(apiConfig.clientId),
      hasClientSecret: Boolean(apiConfig.clientSecret),
      hasAccessToken: Boolean(apiConfig.accessToken),
      hasStoreId: Boolean(apiConfig.storeId),
    },
  });
};
