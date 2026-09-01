import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

export interface ApiErrorResponse {
  success?: boolean;
  message?: string;
  error?: string;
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

    if (typeof data.message === 'string') {
      return data.message;
    }

    if (typeof data.error === 'string') {
      return data.error;
    }
  }

  return null;
};
