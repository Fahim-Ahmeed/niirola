import type { StringValue } from 'ms';

import ms from 'ms';

export const getRefreshTokenExpiryDate = (expiresIn: string): Date => {
  const duration = ms(expiresIn as StringValue);

  if (typeof duration !== 'number') {
    throw new Error('INVALID_REFRESH_TOKEN_EXPIRY');
  }

  return new Date(Date.now() + duration);
};
