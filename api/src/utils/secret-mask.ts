/*
 * ============================================================
 * SECRET MASKING
 * ============================================================
 *
 * Courier credentials must never be returned in clear text.
 *
 * - maskSecret():     "abcd1234efgh5678" -> "••••••••5678"
 * - isMaskedSecret(): true for values produced by maskSecret()
 *
 * isMaskedSecret() is used on write paths so a masked value that
 * round-trips through a client can never overwrite the real secret.
 * ============================================================
 */

export const MASK_CHAR = '•';

const MASK_PREFIX = MASK_CHAR.repeat(8);

/* Show the last 4 characters only for long secrets. */
const MIN_LENGTH_FOR_SUFFIX = 12;

export const maskSecret = (value: unknown): string | undefined => {
  if (typeof value !== 'string' || value.length === 0) {
    return undefined;
  }

  if (value.length >= MIN_LENGTH_FOR_SUFFIX) {
    return `${MASK_PREFIX}${value.slice(-4)}`;
  }

  return MASK_PREFIX;
};

export const isMaskedSecret = (value: unknown): boolean =>
  typeof value === 'string' && value.startsWith(MASK_CHAR.repeat(4));

/* Credential fields that are secrets (never returned in clear text). */
export const COURIER_SECRET_FIELDS = [
  'apiKey',
  'apiSecret',
  'password',
  'clientSecret',
  'accessToken',
] as const;

export type CourierSecretField = (typeof COURIER_SECRET_FIELDS)[number];

/**
 * Returns a copy of an apiConfig-like object where every secret
 * field is masked. Non-secret fields (baseUrl, username, clientId,
 * storeId, environment) are returned as-is.
 */
export const maskApiConfig = <T extends Record<string, unknown>>(
  apiConfig: T | null | undefined,
): Record<string, unknown> | undefined => {
  if (!apiConfig) {
    return undefined;
  }

  const masked: Record<string, unknown> = { ...apiConfig };

  for (const field of COURIER_SECRET_FIELDS) {
    if (field in masked) {
      masked[field] = maskSecret(masked[field]);
    }
  }

  return masked;
};
