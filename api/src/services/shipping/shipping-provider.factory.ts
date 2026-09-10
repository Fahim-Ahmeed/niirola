import type { CourierProviderCode } from '../../types/shipping.types';

import type { ShippingProvider } from './shipping-provider';

import { PathaoAdapter } from './providers/pathao/pathao.adapter';

/**
 * Shipping Provider Factory
 *
 * Only providers with an implemented adapter should be
 * registered here.
 *
 * Future providers:
 * - STEADFAST
 * - REDX
 * - PAPERFLY
 *
 * can be added once their adapters are implemented.
 */
class ShippingProviderFactory {
  private readonly providers: Map<CourierProviderCode, ShippingProvider>;

  constructor() {
    this.providers = new Map<CourierProviderCode, ShippingProvider>([
      ['PATHAO', new PathaoAdapter()],
    ]);
  }

  /**
   * Resolve a shipping provider adapter by provider code.
   */
  getProvider(providerCode: CourierProviderCode): ShippingProvider {
    const provider = this.providers.get(providerCode);

    if (!provider) {
      throw new Error(`Shipping provider adapter not found for ${providerCode}`);
    }

    return provider;
  }

  /**
   * Check whether an adapter is registered.
   */
  hasProvider(providerCode: CourierProviderCode): boolean {
    return this.providers.has(providerCode);
  }

  /**
   * Return all registered provider codes.
   */
  getProviderCodes(): CourierProviderCode[] {
    return Array.from(this.providers.keys());
  }
}

export const shippingProviderFactory = new ShippingProviderFactory();
