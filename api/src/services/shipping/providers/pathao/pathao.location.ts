import type { CheckServiceabilityPayload } from '../../shipping-provider';

import type { CourierProviderCode } from '../../../../types/shipping.types';

/* -------------------------------------------------------------------------- */
/* PATHAO LOCATION TYPES                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Normalized address information used by the Pathao adapter.
 *
 * Pathao currently supports automatic delivery-area resolution
 * from the complete recipient address when creating an order.
 *
 * Therefore we intentionally do NOT store or require:
 *
 * - recipient_city
 * - recipient_zone
 * - recipient_area
 *
 * in this service.
 */
export interface PathaoRecipientAddressInput {
  addressLine: string;

  areaName?: string | null;

  parentLocationName?: string | null;

  parentLocationType?: 'UPAZILA' | 'THANA' | null;

  districtName?: string | null;

  divisionName?: string | null;

  postalCode?: string | null;
}

/**
 * Result of converting a Niirola address snapshot into
 * a Pathao-compatible recipient address.
 */
export interface PathaoRecipientAddressResult {
  recipientAddress: string;
}

/**
 * Provider-specific location metadata.
 *
 * This is deliberately kept separate from Niirola's
 * ShippingZoneType.
 */
export interface PathaoLocationMetadata {
  providerCode: CourierProviderCode;

  providerZone?: string;

  serviceabilityResolvedBy: 'PATHAO_ORDER_CREATION';

  recipientAddress: string;
}

/* -------------------------------------------------------------------------- */
/* PATHAO LOCATION SERVICE                                                    */
/* -------------------------------------------------------------------------- */

class PathaoLocationService {
  readonly providerCode: CourierProviderCode = 'PATHAO';

  /* ------------------------------------------------------------------------ */
  /* RECIPIENT ADDRESS                                                        */
  /* ------------------------------------------------------------------------ */

  /**
   * Build the complete recipient address expected by Pathao.
   *
   * Pathao can determine its delivery area automatically from
   * the complete address during order creation.
   *
   * We therefore send a human-readable address containing:
   *
   * - address line / road / house information
   * - area when available
   * - thana/upazila when available
   * - district
   * - division
   * - postal code when available
   *
   * IMPORTANT:
   *
   * This method does NOT determine:
   *
   * - ISD
   * - Suburbs
   * - OSD
   * - INSIDE_DHAKA
   * - DHAKA_SUBURBAN
   * - OUTSIDE_DHAKA
   *
   * Pathao determines its own operational delivery area when
   * the order is created.
   */
  buildRecipientAddress(input: PathaoRecipientAddressInput): PathaoRecipientAddressResult {
    if (!input || typeof input !== 'object') {
      throw new Error('INVALID_PATHAO_ADDRESS_INPUT');
    }

    const addressLine = this.cleanPart(input.addressLine);

    if (!addressLine) {
      throw new Error('PATHAO_RECIPIENT_ADDRESS_REQUIRED');
    }

    const parts: string[] = [];

    this.pushUniquePart(parts, addressLine);

    this.pushUniquePart(parts, input.areaName);

    this.pushUniquePart(parts, input.parentLocationName);

    this.pushUniquePart(parts, input.districtName);

    this.pushUniquePart(parts, input.divisionName);

    this.pushUniquePart(parts, input.postalCode);

    const recipientAddress = parts.join(', ');

    if (!recipientAddress) {
      throw new Error('PATHAO_RECIPIENT_ADDRESS_REQUIRED');
    }

    return {
      recipientAddress,
    };
  }

  /* ------------------------------------------------------------------------ */
  /* ADDRESS METADATA                                                         */
  /* ------------------------------------------------------------------------ */

  /**
   * Build provider-specific metadata for shipment/order creation.
   *
   * This does NOT perform a remote Pathao request.
   *
   * The actual provider resolution happens when Pathao receives
   * the order creation request.
   */
  buildLocationMetadata(input: PathaoRecipientAddressInput): PathaoLocationMetadata {
    const { recipientAddress } = this.buildRecipientAddress(input);

    return {
      providerCode: this.providerCode,

      serviceabilityResolvedBy: 'PATHAO_ORDER_CREATION',

      recipientAddress,
    };
  }

  /* ------------------------------------------------------------------------ */
  /* LEGACY SERVICEABILITY CONTRACT                                           */
  /* ------------------------------------------------------------------------ */

  /**
   * Kept only for compatibility with the existing generic
   * ShippingProvider location contract.
   *
   * Pathao's current API integration does not require a separate
   * pre-order city/zone/area lookup for order creation.
   *
   * DO NOT implement a fake HTTP request here.
   *
   * If Niirola later obtains an official Pathao serviceability
   * endpoint, this method can be implemented without changing
   * the public generic contract.
   */
  async checkServiceability(_payload: CheckServiceabilityPayload): Promise<never> {
    throw new Error('PATHAO_PRE_ORDER_SERVICEABILITY_NOT_SUPPORTED');
  }

  /* ------------------------------------------------------------------------ */
  /* PRIVATE HELPERS                                                          */
  /* ------------------------------------------------------------------------ */

  /**
   * Clean an address component.
   */
  private cleanPart(value: string | null | undefined): string {
    if (typeof value !== 'string') {
      return '';
    }

    return value.trim().replace(/\s+/g, ' ');
  }

  /**
   * Add a non-empty address component while preventing
   * duplicate values.
   *
   * Comparison is case-insensitive.
   */
  private pushUniquePart(parts: string[], value: string | null | undefined): void {
    const cleaned = this.cleanPart(value);

    if (!cleaned) {
      return;
    }

    const normalized = cleaned.toLowerCase();

    const alreadyExists = parts.some((part) => part.toLowerCase() === normalized);

    if (!alreadyExists) {
      parts.push(cleaned);
    }
  }
}

/* -------------------------------------------------------------------------- */
/* SINGLETON                                                                  */
/* -------------------------------------------------------------------------- */

export const pathaoLocation = new PathaoLocationService();
