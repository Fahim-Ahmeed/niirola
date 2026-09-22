import type {
  CurrentUserResponse,
  LoginPayload,
  LoginResponse,
  LogoutResponse,
} from '../types/auth.types';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error('NEXT_PUBLIC_API_URL is not configured');
}

export const loginUser = async (payload: LoginPayload): Promise<LoginResponse> => {
  const response = await fetch(`${API_URL}/auth/admin/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(payload),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || 'Login failed');
  }

  return result;
};
export const getCurrentUser = async (): Promise<CurrentUserResponse> => {
  let response = await fetch(`${API_URL}/auth/admin/me`, {
    method: 'GET',
    credentials: 'include',
  });

  let result = await response.json();

  if (response.status === 401) {
    const refreshResponse = await fetch(`${API_URL}/auth/admin/refresh`, {
      method: 'POST',
      credentials: 'include',
    });

    const refreshResult = await refreshResponse.json();

    if (!refreshResponse.ok) {
      throw new Error(refreshResult.message || 'Your session has expired. Please log in again.');
    }

    response = await fetch(`${API_URL}/auth/admin/me`, {
      method: 'GET',
      credentials: 'include',
    });

    result = await response.json();
  }

  if (!response.ok) {
    throw new Error(result.message || 'Failed to get current admin');
  }

  return result;
};

export const logoutUser = async (): Promise<LogoutResponse> => {
  const response = await fetch(`${API_URL}/auth/admin/logout`, {
    method: 'POST',
    credentials: 'include',
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || 'Admin logout failed');
  }

  return result;
};
export type ForgotPasswordResponse = {
  success: boolean;
  message: string;
};

export const forgotPassword = async (email: string): Promise<ForgotPasswordResponse> => {
  const response = await fetch(`${API_URL}/auth/forgot-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: email.trim(),
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || 'Unable to process your request');
  }

  return result;
};

export type ResetPasswordPayload = {
  token: string;
  password: string;
};

export type ResetPasswordResponse = {
  success: boolean;
  message: string;
};

export const resetPassword = async (
  payload: ResetPasswordPayload,
): Promise<ResetPasswordResponse> => {
  const response = await fetch(`${API_URL}/auth/reset-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || 'Unable to reset password');
  }

  return result;
};
