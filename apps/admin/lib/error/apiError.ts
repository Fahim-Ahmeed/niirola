import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

export interface ApiErrorResponse {
  success?: boolean;
  message?: string;
  error?: string;
  code?: string;
  errors?: Record<string, string | string[]>;
}

export const isFetchBaseQueryError = (error: unknown): error is FetchBaseQueryError => {
  return typeof error === 'object' && error !== null && 'status' in error;
};

export const getApiErrorMessage = (error: unknown): string | null => {
  if (!isFetchBaseQueryError(error)) {
    return null;
  }

  if (typeof error.data === 'object' && error.data !== null) {
    const data = error.data as ApiErrorResponse;

    /*
     * Prefer explicit error code.
     */
    if (typeof data.code === 'string') {
      return data.code;
    }

    /*
     * Current backend may return the error code
     * through the message field.
     */
    if (typeof data.message === 'string') {
      return data.message;
    }

    if (typeof data.error === 'string') {
      return data.error;
    }
  }

  return null;
};
