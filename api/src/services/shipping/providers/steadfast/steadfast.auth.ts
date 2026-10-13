
import type { ShippingProviderConfig } from '../../shipping-provider';

const DEFAULT_STEADFAST_BASE_URL = 'https://portal.packzy.com/api/v1';

export interface SteadfastAuthConfig {
  baseUrl: string;
  apiKey: string;
  apiSecret: string;
}

export class SteadfastAuth {
  private readonly config: ShippingProviderConfig;

  constructor(config: ShippingProviderConfig) {
    this.config = config;
  }

  getConfig(): SteadfastAuthConfig {
    const baseUrl =
      this.config.baseUrl?.trim() || DEFAULT_STEADFAST_BASE_URL;
    const apiKey = this.config.apiKey?.trim();
    const apiSecret = this.config.apiSecret?.trim();

    if (!apiKey || !apiSecret) {
      throw new Error('STEADFAST_API_CREDENTIALS_NOT_CONFIGURED');
    }

    let parsedUrl: URL;

    try {
      parsedUrl = new URL(baseUrl);
    } catch {
      throw new Error('STEADFAST_BASE_URL_INVALID');
    }

    if (
      parsedUrl.protocol !== 'https:' ||
      parsedUrl.username ||
      parsedUrl.password ||
      parsedUrl.search ||
      parsedUrl.hash
    ) {
      throw new Error('STEADFAST_BASE_URL_INVALID');
    }

    return {
      baseUrl: baseUrl.replace(/\/+$/, ''),
      apiKey,
      apiSecret,
    };
  }

  getBaseUrl(): string {
    return this.getConfig().baseUrl;
  }

  getHeaders(): Record<string, string> {
    const { apiKey, apiSecret } = this.getConfig();

    return {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'Api-Key': apiKey,
      'Secret-Key': apiSecret,
    };
  }
}
