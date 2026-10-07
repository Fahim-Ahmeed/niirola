import { CourierProvider } from '../models/courier-provider.model';

import type { CourierProviderCode } from '../types/shipping.types';

import type {
  CreateCourierProviderInput,
  UpdateCourierProviderInput,
} from '../validators/courier.validators';

class CourierService {
  /**
   * Create a new courier provider.
   */
  async createProvider(data: CreateCourierProviderInput) {
    const existingProvider = await CourierProvider.findOne({
      code: data.code.toUpperCase(),
    });

    if (existingProvider) {
      throw new Error(`Courier provider with code ${data.code} already exists`);
    }

    return CourierProvider.create({
      ...data,
      code: data.code.toUpperCase(),
      isActive: data.isActive ?? true,
      priority: data.priority ?? 0,
    });
  }

  /**
   * Get all courier providers.
   *
   * By default, returns both active and inactive providers.
   */
  async getAllProviders(options?: { activeOnly?: boolean }) {
    const filter = options?.activeOnly ? { isActive: true } : {};

    return CourierProvider.find(filter)
      .sort({
        priority: -1,
        name: 1,
      })
      .lean();
  }

  /**
   * Get a single provider by MongoDB ID.
   */
  async getProviderById(providerId: string) {
    const provider = await CourierProvider.findById(providerId).lean();

    if (!provider) {
      throw new Error('Courier provider not found');
    }

    return provider;
  }

  /**
   * Get provider by stable provider code.
   *
   * Provider code is used by:
   * - courier selection
   * - webhook routing
   * - provider integrations
   * - courier service logic
   */
  async getProviderByCode(code: CourierProviderCode) {
    const normalizedCode = code.toUpperCase() as CourierProviderCode;

    const provider = await CourierProvider.findOne({
      code: normalizedCode,
    }).lean();

    if (!provider) {
      throw new Error(`Courier provider ${normalizedCode} not found`);
    }

    return provider;
  }

  /**
   * Get only active providers.
   *
   * Used by courier selection and operational flows.
   */
  async getActiveProviders() {
    return CourierProvider.find({
      isActive: true,
    })
      .sort({
        priority: -1,
        name: 1,
      })
      .lean();
  }

  /**
   * Update provider configuration.
   *
   * Provider credentials are intentionally excluded.
   * Credential updates are handled by dedicated methods.
   */
  async updateProvider(providerId: string, data: UpdateCourierProviderInput) {
    const provider = await CourierProvider.findById(providerId);

    if (!provider) {
      throw new Error('Courier provider not found');
    }

    /**
     * Provider code is treated as stable.
     *
     * Changing the code can break:
     * - webhook routing
     * - provider integrations
     * - historical references
     * - factory mappings
     */
    if (data.code && data.code !== provider.code) {
      const normalizedCode = data.code.toUpperCase();

      const existingProvider = await CourierProvider.findOne({
        code: normalizedCode,
        _id: {
          $ne: provider._id,
        },
      });

      if (existingProvider) {
        throw new Error(`Courier provider with code ${normalizedCode} already exists`);
      }

      /**
       * Keep provider code normalized.
       */
      data = {
        ...data,
        code: normalizedCode as typeof data.code,
      };
    }

    Object.assign(provider, data);

    await provider.save();

    return provider.toObject();
  }

  /**
   * Activate a courier provider.
   */
  async activateProvider(providerId: string) {
    const provider = await CourierProvider.findByIdAndUpdate(
      providerId,
      {
        $set: {
          isActive: true,
        },
      },
      {
        returnDocument: 'after',
        runValidators: true,
      },
    ).lean();

    if (!provider) {
      throw new Error('Courier provider not found');
    }

    return provider;
  }

  /**
   * Deactivate a courier provider.
   *
   * Existing shipments remain untouched.
   * The provider simply becomes unavailable
   * for new operational selection.
   */
  async deactivateProvider(providerId: string) {
    const provider = await CourierProvider.findByIdAndUpdate(
      providerId,
      {
        $set: {
          isActive: false,
        },
      },
      {
        returnDocument: 'after',
        runValidators: true,
      },
    ).lean();

    if (!provider) {
      throw new Error('Courier provider not found');
    }

    return provider;
  }

  /**
   * Update provider priority.
   *
   * Lower number means lower selection priority.
   */
  async updatePriority(providerId: string, priority: number) {
    if (!Number.isInteger(priority) || priority < 0) {
      throw new Error('Priority must be a non-negative integer');
    }

    const provider = await CourierProvider.findByIdAndUpdate(
      providerId,
      {
        $set: {
          priority,
        },
      },
      {
        returnDocument: 'after',
        runValidators: true,
      },
    ).lean();

    if (!provider) {
      throw new Error('Courier provider not found');
    }

    return provider;
  }

  /**
   * Check whether a provider supports COD.
   */
  async supportsCOD(providerCode: CourierProviderCode) {
    const provider = await this.getProviderByCode(providerCode);

    return provider.isActive && provider.supportsCOD;
  }

  /**
   * Check whether a provider supports tracking.
   */
  async supportsTracking(providerCode: CourierProviderCode) {
    const provider = await this.getProviderByCode(providerCode);

    return provider.isActive && provider.supportsTracking;
  }

  /**
   * Check whether a provider supports webhook.
   */
  async supportsWebhook(providerCode: CourierProviderCode) {
    const provider = await this.getProviderByCode(providerCode);

    return provider.isActive && provider.supportsWebhook;
  }
}

export const courierService = new CourierService();
