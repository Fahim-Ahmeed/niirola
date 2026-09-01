import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import type { SerializedError } from '@reduxjs/toolkit';

interface ApiErrorResponse {
  success?: boolean;
  message?: string;
}

const isFetchBaseQueryError = (error: unknown): error is FetchBaseQueryError => {
  return typeof error === 'object' && error !== null && 'status' in error;
};

const isApiErrorResponse = (data: unknown): data is ApiErrorResponse => {
  return typeof data === 'object' && data !== null && 'message' in data;
};

export const getApiErrorMessage = (error: unknown): string | undefined => {
  if (isFetchBaseQueryError(error)) {
    if (isApiErrorResponse(error.data)) {
      return error.data.message;
    }

    return undefined;
  }

  if (typeof error === 'object' && error !== null && 'message' in error) {
    const serializedError = error as SerializedError;

    return serializedError.message;
  }

  return undefined;
};
