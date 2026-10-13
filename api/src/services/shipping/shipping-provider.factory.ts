import type { CourierProviderCode } from '../../types/shipping.types';
import { SteadfastAdapter } from './providers/steadfast/steadfast.adapter';
import type { ShippingProvider, ShippingProviderConfig } from './shipping-provider';

import { PathaoAdapter } from './providers/pathao/pathao.adapter';

class ShippingProviderFactory {
  private readonly registeredProviders = new Set<CourierProviderCode>([
    'PATHAO',
    'STEADFAST',
  ]);

  private testProviderOverrides = new Map<
    CourierProviderCode,
    ShippingProvider
  >();

  getProvider(
    providerCode: CourierProviderCode,
    config: ShippingProviderConfig,
  ): ShippingProvider {
    const testProvider = this.testProviderOverrides.get(providerCode);

    if (testProvider) {
      return testProvider;
    }

    if (!this.registeredProviders.has(providerCode)) {
      throw new Error(
        `Shipping provider adapter not found for ${providerCode}`,
      );
    }

    switch (providerCode) {
      case 'PATHAO':
        return new PathaoAdapter(config);
      case 'STEADFAST':
      return new SteadfastAdapter(config);
      default:
        throw new Error(
          `Shipping provider adapter not found for ${providerCode}`,
        );
    }
  }

  hasProvider(providerCode: CourierProviderCode): boolean {
    return this.registeredProviders.has(providerCode);
  }

  getProviderCodes(): CourierProviderCode[] {
    return Array.from(this.registeredProviders);
  }

  /**
   * Test-only adapter override.
   *
   * This does not register a new production courier provider.
   * It only allows runtime tests to replace an existing provider
   * adapter without calling the external courier API.
   */
  setTestProviderOverride(
    providerCode: CourierProviderCode,
    provider: ShippingProvider,
  ): void {
    this.testProviderOverrides.set(providerCode, provider);
  }

  /**
   * Clears a test-only provider override.
   */
  clearTestProviderOverride(providerCode: CourierProviderCode): void {
    this.testProviderOverrides.delete(providerCode);
  }

  /**
   * Clears all test-only provider overrides.
   */
  clearAllTestProviderOverrides(): void {
    this.testProviderOverrides.clear();
  }
}

export const shippingProviderFactory = new ShippingProviderFactory();