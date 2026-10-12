/**
 * Thrown by a provider adapter / booking layer ONLY when it is
 * certain the courier did NOT create the shipment
 * (pre-flight validation, config errors, definite 4xx rejection).
 *
 * Any other error is treated as ambiguous.
 */
export class ProviderBookingNotCreatedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ProviderBookingNotCreatedError';
  }
}