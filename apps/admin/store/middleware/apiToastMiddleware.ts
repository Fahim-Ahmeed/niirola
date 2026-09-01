import { isRejectedWithValue, type Middleware } from '@reduxjs/toolkit';
import { toast } from 'sonner';

import { getApiErrorMessage } from '@/lib/error/apiError';
import { getErrorMessage } from '@/lib/error/errorMessage';

export const apiToastMiddleware: Middleware = () => (next) => (action) => {
  const result = next(action);

  if (isRejectedWithValue(action)) {
    const errorCode = getApiErrorMessage(action.payload);

    if (errorCode) {
      toast.error(getErrorMessage(errorCode));
    } else {
      toast.error('Something went wrong. Please try again.');
    }
  }

  return result;
};
