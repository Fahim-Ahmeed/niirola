/*
 * ============================================================
 * BANGLADESH MOBILE NUMBER NORMALIZATION
 * ============================================================
 *
 * Accepts the common ways customers type a number and returns the
 * canonical 11-digit local format (01XXXXXXXXX), which is what
 * couriers such as Pathao require.
 *
 * Accepted:
 *   01712345678
 *   +8801712345678
 *   8801712345678
 *   01712-345678 / 01712 345 678 / (0171) 2345678
 *
 * Returns null when the value is not a valid BD mobile number.
 * ============================================================
 */

const BD_MOBILE_PATTERN = /^01[3-9]\d{8}$/;

export const normalizeBdPhone = (raw: unknown): string | null => {
  if (typeof raw !== 'string') {
    return null;
  }

  let value = raw.replace(/[\s\-().]/g, '');

  if (value.startsWith('+')) {
    value = value.slice(1);
  }

  if (value.startsWith('880') && value.length === 13) {
    value = `0${value.slice(3)}`;
  }

  return BD_MOBILE_PATTERN.test(value) ? value : null;
};

export const isValidBdPhone = (raw: unknown): boolean => normalizeBdPhone(raw) !== null;
