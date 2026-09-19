import type { ClientSession } from 'mongoose';

import type { ShippingZoneType } from './shipping.service';

/*
 * ============================================================
 * TYPES
 * ============================================================
 */

/**
 * Provider/source that resolved the location.
 *
 * IMPORTANT:
 *
 * Niirola does not assume that a provider's own location
 * classification is identical to Niirola's shipping zones.
 *
 * Example:
 *
 * Pathao:
 *   ISD / Suburbs / OSD
 *
 * Niirola:
 *   INSIDE_DHAKA / DHAKA_SUBURBAN / OUTSIDE_DHAKA
 *
 * The mapping between those concepts belongs to the provider
 * integration layer.
 */
export type ShippingLocationResolutionSource = 'PATHAO' | 'STEADFAST' | 'ADMIN' | 'SYSTEM';

/**
 * Confidence of the location resolution.
 */
export type ShippingLocationResolutionConfidence = 'EXACT' | 'PROVIDER_RESOLVED';

/**
 * Normalized Niirola shipping-location result.
 */
export interface ShippingLocationResolution {
  zoneType: ShippingZoneType;

  source: ShippingLocationResolutionSource;

  /**
   * Provider-specific classification.
   *
   * Example:
   *
   * Pathao -> ISD | Suburbs | OSD
   *
   * This value must never be treated as a Niirola
   * ShippingZoneType.
   */
  providerZone?: string;

  confidence: ShippingLocationResolutionConfidence;

  /**
   * Optional provider/system metadata.
   *
   * Keep this non-authoritative. It can be used for
   * debugging, auditing, or future provider-specific data.
   */
  metadata?: Record<string, unknown>;
}

/**
 * Input used to normalize a location-resolution result.
 */
export interface ResolveShippingLocationInput {
  zoneType: ShippingZoneType;

  source: ShippingLocationResolutionSource;

  providerZone?: string;

  confidence?: ShippingLocationResolutionConfidence;

  metadata?: Record<string, unknown>;
}

/*
 * ============================================================
 * CONSTANTS
 * ============================================================
 */

const SHIPPING_ZONE_TYPES: readonly ShippingZoneType[] = [
  'INSIDE_DHAKA',
  'DHAKA_SUBURBAN',
  'OUTSIDE_DHAKA',
];

const SHIPPING_LOCATION_SOURCES: readonly ShippingLocationResolutionSource[] = [
  'PATHAO',
  'STEADFAST',
  'ADMIN',
  'SYSTEM',
];

const SHIPPING_LOCATION_CONFIDENCE: readonly ShippingLocationResolutionConfidence[] = [
  'EXACT',
  'PROVIDER_RESOLVED',
];

/*
 * ============================================================
 * VALIDATION HELPERS
 * ============================================================
 */

const isShippingZoneType = (value: unknown): value is ShippingZoneType => {
  return typeof value === 'string' && SHIPPING_ZONE_TYPES.includes(value as ShippingZoneType);
};

const isShippingLocationSource = (value: unknown): value is ShippingLocationResolutionSource => {
  return (
    typeof value === 'string' &&
    SHIPPING_LOCATION_SOURCES.includes(value as ShippingLocationResolutionSource)
  );
};

const isShippingLocationConfidence = (
  value: unknown,
): value is ShippingLocationResolutionConfidence => {
  return (
    typeof value === 'string' &&
    SHIPPING_LOCATION_CONFIDENCE.includes(value as ShippingLocationResolutionConfidence)
  );
};

/*
 * ============================================================
 * NORMALIZE
 * ============================================================
 */

/**
 * Normalize and validate a provider/system location result.
 *
 * IMPORTANT:
 *
 * This function intentionally does NOT inspect:
 *
 * - district name
 * - upazila name
 * - thana name
 * - area name
 * - postal code
 *
 * and does NOT contain hardcoded geographic rules.
 *
 * Geographic classification must come from the responsible
 * provider/integration layer or an explicit trusted system
 * source.
 */
export const resolveShippingLocation = (
  input: ResolveShippingLocationInput,
  _session?: ClientSession,
): ShippingLocationResolution => {
  if (!input || typeof input !== 'object') {
    throw new Error('INVALID_SHIPPING_LOCATION_INPUT');
  }

  if (!isShippingZoneType(input.zoneType)) {
    throw new Error('INVALID_SHIPPING_ZONE_TYPE');
  }

  if (!isShippingLocationSource(input.source)) {
    throw new Error('INVALID_SHIPPING_LOCATION_SOURCE');
  }

  const confidence = input.confidence ?? 'PROVIDER_RESOLVED';

  if (!isShippingLocationConfidence(confidence)) {
    throw new Error('INVALID_SHIPPING_LOCATION_CONFIDENCE');
  }

  const providerZone =
    typeof input.providerZone === 'string' ? input.providerZone.trim() : undefined;

  if (input.source === 'PATHAO' && !providerZone) {
    throw new Error('PATHAO_PROVIDER_ZONE_REQUIRED');
  }

  if (input.source === 'STEADFAST' && !providerZone) {
    throw new Error('STEADFAST_PROVIDER_ZONE_REQUIRED');
  }

  return {
    zoneType: input.zoneType,
    source: input.source,
    ...(providerZone
      ? {
          providerZone,
        }
      : {}),
    confidence,
    ...(input.metadata
      ? {
          metadata: {
            ...input.metadata,
          },
        }
      : {}),
  };
};

/*
 * ============================================================
 * ASSERT
 * ============================================================
 */

/**
 * Validate an already-resolved location result.
 *
 * Useful when a service receives a resolution object from
 * another internal service.
 */
export const assertShippingLocationResolution = (resolution: ShippingLocationResolution): void => {
  if (!resolution || typeof resolution !== 'object') {
    throw new Error('INVALID_SHIPPING_LOCATION_RESOLUTION');
  }

  if (!isShippingZoneType(resolution.zoneType)) {
    throw new Error('INVALID_SHIPPING_ZONE_TYPE');
  }

  if (!isShippingLocationSource(resolution.source)) {
    throw new Error('INVALID_SHIPPING_LOCATION_SOURCE');
  }

  if (!isShippingLocationConfidence(resolution.confidence)) {
    throw new Error('INVALID_SHIPPING_LOCATION_CONFIDENCE');
  }

  if (resolution.source === 'PATHAO' && !resolution.providerZone) {
    throw new Error('PATHAO_PROVIDER_ZONE_REQUIRED');
  }

  if (resolution.source === 'STEADFAST' && !resolution.providerZone) {
    throw new Error('STEADFAST_PROVIDER_ZONE_REQUIRED');
  }
};

/*
 * ============================================================
 * CONVENIENCE HELPERS
 * ============================================================
 */

/**
 * Create an exact system/admin resolution.
 *
 * This should only be used when the caller already has an
 * authoritative Niirola zone classification.
 */
export const createExactShippingLocationResolution = (
  zoneType: ShippingZoneType,
  source: 'ADMIN' | 'SYSTEM' = 'SYSTEM',
  metadata?: Record<string, unknown>,
): ShippingLocationResolution => {
  return resolveShippingLocation({
    zoneType,
    source,
    confidence: 'EXACT',
    metadata,
  });
};

/**
 * Create a provider-resolved location result.
 *
 * The provider-specific zone is preserved as metadata while
 * the normalized Niirola zone remains separate.
 */
export const createProviderShippingLocationResolution = (
  zoneType: ShippingZoneType,
  source: 'PATHAO' | 'STEADFAST',
  providerZone: string,
  metadata?: Record<string, unknown>,
): ShippingLocationResolution => {
  return resolveShippingLocation({
    zoneType,
    source,
    providerZone,
    confidence: 'PROVIDER_RESOLVED',
    metadata,
  });
};

/*
 * ============================================================
 * TYPE GUARDS
 * ============================================================
 */

export const isResolvedShippingZoneType = (value: unknown): value is ShippingZoneType => {
  return isShippingZoneType(value);
};

/**
 * Check whether a resolution came from a courier/provider.
 */
export const isProviderResolvedShippingLocation = (
  resolution: ShippingLocationResolution,
): boolean => {
  return resolution.source === 'PATHAO' || resolution.source === 'STEADFAST';
};

/**
 * Check whether the resolution is an authoritative Niirola
 * classification rather than a provider classification.
 */
export const isExactShippingLocation = (resolution: ShippingLocationResolution): boolean => {
  return (
    resolution.confidence === 'EXACT' &&
    (resolution.source === 'ADMIN' || resolution.source === 'SYSTEM')
  );
};
