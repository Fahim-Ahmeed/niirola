import type { CourierProviderCode } from '../../types/shipping.types';

import type { ShippingProvider, ShippingProviderConfig } from './shipping-provider';

import { PathaoAdapter } from './providers/pathao/pathao.adapter';

class ShippingProviderFactory {
  private readonly registeredProviders = new Set<CourierProviderCode>(['PATHAO']);

  getProvider(providerCode: CourierProviderCode, config: ShippingProviderConfig): ShippingProvider {
    if (!this.registeredProviders.has(providerCode)) {
      throw new Error(`Shipping provider adapter not found for ${providerCode}`);
    }

    switch (providerCode) {
      case 'PATHAO':
        return new PathaoAdapter(config);

      default:
        throw new Error(`Shipping provider adapter not found for ${providerCode}`);
    }
  }

  hasProvider(providerCode: CourierProviderCode): boolean {
    return this.registeredProviders.has(providerCode);
  }

  getProviderCodes(): CourierProviderCode[] {
    return Array.from(this.registeredProviders);
  }
}

export const shippingProviderFactory = new ShippingProviderFactory();
