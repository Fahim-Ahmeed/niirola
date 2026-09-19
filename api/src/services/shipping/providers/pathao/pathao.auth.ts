import type { ShippingProviderConfig } from '../../shipping-provider';

export interface PathaoAuthConfig {
  baseUrl: string;
  accessToken: string;
  storeId: number;
}

/**
 * Pathao-specific authentication/configuration boundary.
 *
 * Credentials are supplied by the configured CourierProvider
 * instead of being read directly from global environment config.
 */
class PathaoAuth {
  private readonly config: ShippingProviderConfig;

  constructor(config: ShippingProviderConfig) {
    this.config = config;
  }

  getConfig(): PathaoAuthConfig {
    const baseUrl = this.config.baseUrl?.trim();

    const accessToken = this.config.accessToken?.trim();

    const storeId = Number(this.config.storeId);

    if (!baseUrl) {
      throw new Error('Pathao base URL is not configured');
    }

    if (!accessToken) {
      throw new Error('Pathao access token is not configured');
    }

    if (!Number.isInteger(storeId) || storeId <= 0) {
      throw new Error('Pathao store ID is not configured correctly');
    }

    return {
      baseUrl,
      accessToken,
      storeId,
    };
  }

  getAuthorizationHeader(): string {
    const { accessToken } = this.getConfig();

    return `Bearer ${accessToken}`;
  }

  getStoreId(): number {
    return this.getConfig().storeId;
  }

  getBaseUrl(): string {
    return this.getConfig().baseUrl;
  }
}

export { PathaoAuth };
