import { Types } from 'mongoose';

import { CourierProvider } from '../models/courier-provider.model';

import {
  CreateCourierProviderInput,
  UpdateCourierProviderInput,
  UpdateCourierProviderCredentialsInput,
} from '../validators/courier-provider.validators';

const COURIER_PROVIDER_NOT_FOUND = 'Courier provider not found';

const COURIER_PROVIDER_CODE_EXISTS = 'Courier provider code already exists';

const COURIER_PROVIDER_NAME_EXISTS = 'Courier provider name already exists';

const validateObjectId = (value: string, fieldName: string) => {
  if (!Types.ObjectId.isValid(value)) {
    throw new Error(`Invalid ${fieldName}`);
  }
};

/**
 * Create Courier Provider
 */
export const createCourierProvider = async (data: CreateCourierProviderInput) => {
  const normalizedCode = data.code.trim().toUpperCase();

  const normalizedName = data.name.trim();

  const existingCode = await CourierProvider.findOne({
    code: normalizedCode,
  });

  if (existingCode) {
    throw new Error(COURIER_PROVIDER_CODE_EXISTS);
  }

  const existingName = await CourierProvider.findOne({
    name: normalizedName,
  });

  if (existingName) {
    throw new Error(COURIER_PROVIDER_NAME_EXISTS);
  }

  const courierProvider = await CourierProvider.create({
    ...data,
    name: normalizedName,
    code: normalizedCode,
  });

  return courierProvider;
};

/**
 * Get all Courier Providers
 *
 * Credentials are excluded automatically because
 * apiConfig credentials use select: false.
 */
export const getAllCourierProviders = async (params?: { isActive?: boolean }) => {
  const filter: Record<string, unknown> = {};

  if (params?.isActive !== undefined) {
    filter.isActive = params.isActive;
  }

  return CourierProvider.find(filter).sort({
    priority: 1,
    name: 1,
  });
};

/**
 * Get Courier Provider by ID
 */
export const getCourierProviderById = async (id: string) => {
  validateObjectId(id, 'courier provider ID');

  const courierProvider = await CourierProvider.findById(id);

  if (!courierProvider) {
    throw new Error(COURIER_PROVIDER_NOT_FOUND);
  }

  return courierProvider;
};

/**
 * Get active Courier Providers
 *
 * Used by courier selection logic.
 *
 * IMPORTANT:
 * This intentionally returns every active provider,
 * regardless of autoAssignmentEnabled.
 *
 * Manual assignment can use any active provider.
 * AUTO selection applies the additional
 * autoAssignmentEnabled filter separately.
 */
export const getActiveCourierProviders = async () => {
  return CourierProvider.find({
    isActive: true,
  }).sort({
    priority: 1,
    name: 1,
  });
};

/**
 * Update Courier Provider
 */
export const updateCourierProvider = async (id: string, data: UpdateCourierProviderInput) => {
  validateObjectId(id, 'courier provider ID');

  const courierProvider = await CourierProvider.findById(id);

  if (!courierProvider) {
    throw new Error(COURIER_PROVIDER_NOT_FOUND);
  }

  /**
   * Check duplicate code
   */
  if (data.code !== undefined) {
    const normalizedCode = data.code.trim().toUpperCase();

    const existingCode = await CourierProvider.findOne({
      _id: { $ne: courierProvider._id },
      code: normalizedCode,
    });

    if (existingCode) {
      throw new Error(COURIER_PROVIDER_CODE_EXISTS);
    }

    courierProvider.code = normalizedCode;
  }

  /**
   * Check duplicate name
   */
  if (data.name !== undefined) {
    const normalizedName = data.name.trim();

    const existingName = await CourierProvider.findOne({
      _id: { $ne: courierProvider._id },
      name: normalizedName,
    });

    if (existingName) {
      throw new Error(COURIER_PROVIDER_NAME_EXISTS);
    }

    courierProvider.name = normalizedName;
  }

  if (data.description !== undefined) {
    courierProvider.description = data.description;
  }

  if (data.logo !== undefined) {
    courierProvider.set('logo', data.logo);
  }

  if (data.supportsCOD !== undefined) {
    courierProvider.supportsCOD = data.supportsCOD;
  }

  if (data.supportsTracking !== undefined) {
    courierProvider.supportsTracking = data.supportsTracking;
  }

  if (data.supportsWebhook !== undefined) {
    courierProvider.supportsWebhook = data.supportsWebhook;
  }

  if (data.priority !== undefined) {
    courierProvider.priority = data.priority;
  }

  /**
   * Controls eligibility for AUTO shipment assignment.
   *
   * This is intentionally independent from isActive.
   *
   * isActive = provider can be used operationally.
   * autoAssignmentEnabled = provider can be selected automatically.
   */
  if (data.autoAssignmentEnabled !== undefined) {
    courierProvider.autoAssignmentEnabled = data.autoAssignmentEnabled;
  }

  if (data.isActive !== undefined) {
    courierProvider.isActive = data.isActive;
  }

  if (data.apiConfig !== undefined) {
    /**
     * General API configuration.
     *
     * Credentials are intentionally not merged
     * here from the existing document because
     * they are select:false.
     *
     * Credential changes should use the dedicated
     * credential update service.
     */
    const { baseUrl, environment } = data.apiConfig;

    if (baseUrl !== undefined) {
      courierProvider.set('apiConfig.baseUrl', baseUrl);
    }

    if (environment !== undefined) {
      courierProvider.set('apiConfig.environment', environment);
    }
  }

  if (data.settings !== undefined) {
    courierProvider.set('settings', data.settings);
  }

  await courierProvider.save();

  return courierProvider;
};

/**
 * Update Courier Provider Credentials
 *
 * Explicitly selects apiConfig first because
 * credentials are hidden by default.
 */
export const updateCourierProviderCredentials = async (
  id: string,
  data: UpdateCourierProviderCredentialsInput,
) => {
  validateObjectId(id, 'courier provider ID');

  const courierProvider = await CourierProvider.findById(id).select(
    '+apiConfig.apiKey ' +
      '+apiConfig.apiSecret ' +
      '+apiConfig.username ' +
      '+apiConfig.password ' +
      '+apiConfig.clientId ' +
      '+apiConfig.clientSecret ' +
      '+apiConfig.accessToken ' +
      '+apiConfig.storeId',
  );

  if (!courierProvider) {
    throw new Error(COURIER_PROVIDER_NOT_FOUND);
  }

  if (data.baseUrl !== undefined) {
    courierProvider.set('apiConfig.baseUrl', data.baseUrl);
  }

  if (data.environment !== undefined) {
    courierProvider.set('apiConfig.environment', data.environment);
  }

  if (data.apiKey !== undefined) {
    courierProvider.set('apiConfig.apiKey', data.apiKey);
  }

  if (data.apiSecret !== undefined) {
    courierProvider.set('apiConfig.apiSecret', data.apiSecret);
  }

  if (data.username !== undefined) {
    courierProvider.set('apiConfig.username', data.username);
  }

  if (data.password !== undefined) {
    courierProvider.set('apiConfig.password', data.password);
  }

  if (data.clientId !== undefined) {
    courierProvider.set('apiConfig.clientId', data.clientId);
  }

  if (data.clientSecret !== undefined) {
    courierProvider.set('apiConfig.clientSecret', data.clientSecret);
  }

  if (data.accessToken !== undefined) {
    courierProvider.set('apiConfig.accessToken', data.accessToken);
  }

  if (data.storeId !== undefined) {
    courierProvider.set('apiConfig.storeId', data.storeId);
  }

  await courierProvider.save();

  /**
   * Return normal provider document.
   * Credential fields remain hidden because of select:false.
   */
  return CourierProvider.findById(id);
};

/**
 * Toggle Courier Provider Status
 *
 * This only controls general operational availability.
 *
 * It intentionally does NOT modify autoAssignmentEnabled.
 */
export const toggleCourierProviderStatus = async (id: string, isActive: boolean) => {
  validateObjectId(id, 'courier provider ID');

  const courierProvider = await CourierProvider.findByIdAndUpdate(
    id,
    { isActive },
    {
      returnDocument: 'after',
      runValidators: true,
    },
  );

  if (!courierProvider) {
    throw new Error(COURIER_PROVIDER_NOT_FOUND);
  }

  return courierProvider;
};

/**
 * Delete Courier Provider
 *
 * Hard delete is intentionally kept here for now.
 *
 * Before production use, this should be protected
 * from deletion if ShippingRate or Shipment records
 * still reference this provider.
 */
export const deleteCourierProvider = async (id: string) => {
  validateObjectId(id, 'courier provider ID');

  const courierProvider = await CourierProvider.findByIdAndDelete(id);

  if (!courierProvider) {
    throw new Error(COURIER_PROVIDER_NOT_FOUND);
  }

  return courierProvider;
};

/**
 * Get Courier Provider credentials
 *
 * Internal use only.
 *
 * This function should NEVER be exposed through
 * a normal admin listing endpoint.
 */
export const getCourierProviderCredentials = async (id: string) => {
  validateObjectId(id, 'courier provider ID');

  const courierProvider = await CourierProvider.findById(id).select(
    '+apiConfig.apiKey ' +
      '+apiConfig.apiSecret ' +
      '+apiConfig.username ' +
      '+apiConfig.password ' +
      '+apiConfig.clientId ' +
      '+apiConfig.clientSecret ' +
      '+apiConfig.accessToken ' +
      '+apiConfig.storeId',
  );

  if (!courierProvider) {
    throw new Error(COURIER_PROVIDER_NOT_FOUND);
  }

  return courierProvider;
};
