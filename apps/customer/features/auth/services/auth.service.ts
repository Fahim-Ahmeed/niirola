import {
  LoginPayload,
  LoginResponse,
  CurrentUserResponse,
  LogoutResponse,
} from "../types/auth.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// --------------------------------
// Register
// --------------------------------

type RegisterPayload = {
  name: string;
  email: string;
  password: string;
};

type RegisterResponse = {
  success: boolean;
  message: string;
  data?: {
    id: string;
    name: string;
    email: string;
    role: string;
    isEmailVerified: boolean;
    isActive: boolean;
    createdAt: string;
  };
};

export const registerUser = async (payload: RegisterPayload): Promise<RegisterResponse> => {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Registration failed");
  }

  return result;
};

// --------------------------------
// Login
// --------------------------------

export const loginUser = async (payload: LoginPayload): Promise<LoginResponse> => {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Login failed");
  }

  return result;
};

// --------------------------------
// Google Login
// --------------------------------

export const googleLogin = async (credential: string): Promise<LoginResponse> => {
  const response = await fetch(`${API_URL}/auth/google`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({
      credential,
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Google login failed");
  }

  return result;
};
// --------------------------------
// Logout
// --------------------------------

export const logoutUser = async (): Promise<LogoutResponse> => {
  const response = await fetch(`${API_URL}/auth/logout`, {
    method: "POST",
    credentials: "include",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Logout failed");
  }

  return result;
};

// --------------------------------
// Current User
// --------------------------------

export const getCurrentUser = async (): Promise<CurrentUserResponse> => {
  let response = await fetch(`${API_URL}/auth/me`, {
    method: "GET",
    credentials: "include",
  });

  let result = await response.json();

  /*
   * Access token may have expired.
   * Try to refresh the customer session once.
   */
  if (response.status === 401) {
    const refreshResponse = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });

    const refreshResult = await refreshResponse.json();

    if (!refreshResponse.ok) {
      throw new Error(refreshResult.message || "Your session has expired. Please log in again.");
    }

    /*
     * Refresh succeeded.
     * The backend has issued a new access token cookie.
     *
     * Retry /auth/me with the new cookie.
     */
    response = await fetch(`${API_URL}/auth/me`, {
      method: "GET",
      credentials: "include",
    });

    result = await response.json();
  }

  if (!response.ok) {
    throw new Error(result.message || "Failed to get current user");
  }

  return result;
};
//resendEmailVerification
export const resendVerificationEmail = async (email: string) => {
  const response = await fetch(`${API_URL}/auth/resend-verification`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to resend verification email");
  }

  return result;
};

// --------------------------------
// Forgot Password
// --------------------------------

type ForgotPasswordResponse = {
  success: boolean;
  message: string;
};

export const forgotPassword = async (email: string): Promise<ForgotPasswordResponse> => {
  const response = await fetch(`${API_URL}/auth/forgot-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to process your request");
  }

  return result;
};

// --------------------------------
// Reset Password
// --------------------------------

type ResetPasswordPayload = {
  token: string;
  password: string;
};

type ResetPasswordResponse = {
  success: boolean;
  message: string;
};

export const resetPassword = async (
  payload: ResetPasswordPayload
): Promise<ResetPasswordResponse> => {
  const response = await fetch(`${API_URL}/auth/reset-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to reset password");
  }

  return result;
};
