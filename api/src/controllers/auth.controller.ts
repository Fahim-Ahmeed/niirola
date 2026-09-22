import { Request, Response } from 'express';
import { loginWithGoogle } from '../services/google-auth.service';
import { verifyEmailVerificationToken } from '../services/email-verification.service';
import {
  loginUser,
  registerUser,
  loginAdmin,
  refreshCustomerSession,
  refreshAdminSession,
  revokeRefreshSession,
  resendVerificationEmail,
  forgotPassword as forgotPasswordService,
  resetPassword as resetPasswordService,
} from '../services/auth.service';
import {
  recordFailedLoginAttempt,
  resetLoginAttempts,
} from '../middlewares/login-attempt.middleware';

import {
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../validators/auth.validators';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { User } from '../models/user.model';
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const validatedData = registerSchema.parse(req.body);

    const user = await registerUser(validatedData);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: user,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'EMAIL_ALREADY_EXISTS') {
        res.status(409).json({
          success: false,
          message: 'An account with this email already exists',
        });
        return;
      }
      if (error.message === 'VERIFICATION_EMAIL_FAILED') {
        res.status(500).json({
          success: false,
          message: 'Account created, but verification email could not be sent.',
        });
        return;
      }
      res.status(400).json({
        success: false,
        message: error.message,
      });

      return;
    }

    res.status(500).json({
      success: false,
      message: 'Something went wrong',
    });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const validatedData = loginSchema.parse(req.body);

    const result = await loginUser(validatedData);

    resetLoginAttempts(validatedData.email);

    res.cookie('customerAccessToken', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/',
      maxAge: 60 * 60 * 1000,
    });

    res.cookie('customerRefreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: result.user,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'INVALID_CREDENTIALS') {
        recordFailedLoginAttempt(typeof req.body?.email === 'string' ? req.body.email : '');

        res.status(401).json({
          success: false,
          message: 'Invalid email or password',
        });
        return;
      }

      if (error.message === 'CUSTOMER_ACCESS_REQUIRED') {
        res.status(403).json({
          success: false,
          message: 'Customer access required',
        });
        return;
      }

      if (error.message === 'ACCOUNT_INACTIVE') {
        res.status(403).json({
          success: false,
          message: 'Your account is inactive',
        });
        return;
      }

      if (error.message === 'EMAIL_NOT_VERIFIED') {
        res.status(403).json({
          success: false,
          message: 'Please verify your email before logging in',
        });
        return;
      }

      if (error.name === 'ZodError') {
        res.status(400).json({
          success: false,
          message: 'Invalid request data',
        });
        return;
      }

      res.status(400).json({
        success: false,
        message: error.message,
      });

      return;
    }

    res.status(500).json({
      success: false,
      message: 'Something went wrong',
    });
  }
};

// ------------------------------------
// Admin Login
// ------------------------------------

export const adminLogin = async (req: Request, res: Response): Promise<void> => {
  try {
    const validatedData = loginSchema.parse(req.body);

    const result = await loginAdmin(validatedData);

    resetLoginAttempts(validatedData.email);

    res.cookie('adminAccessToken', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/',
      maxAge: 60 * 60 * 1000,
    });

    res.cookie('adminRefreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: 'Admin login successful',
      data: {
        user: result.user,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'INVALID_CREDENTIALS') {
        recordFailedLoginAttempt(typeof req.body?.email === 'string' ? req.body.email : '');

        res.status(401).json({
          success: false,
          message: 'Invalid email or password',
        });
        return;
      }

      if (error.message === 'ADMIN_ACCESS_REQUIRED') {
        res.status(403).json({
          success: false,
          message: 'Admin access required',
        });
        return;
      }

      if (error.message === 'ACCOUNT_INACTIVE') {
        res.status(403).json({
          success: false,
          message: 'Your account is inactive',
        });
        return;
      }

      if (error.message === 'EMAIL_NOT_VERIFIED') {
        res.status(403).json({
          success: false,
          message: 'Please verify your email before logging in',
        });
        return;
      }

      if (error.name === 'ZodError') {
        res.status(400).json({
          success: false,
          message: 'Invalid request data',
        });
        return;
      }

      res.status(400).json({
        success: false,
        message: error.message,
      });

      return;
    }

    res.status(500).json({
      success: false,
      message: 'Something went wrong',
    });
  }
};

export const googleLogin = async (req: Request, res: Response): Promise<void> => {
  try {
    const { credential } = req.body;

    if (typeof credential !== 'string' || !credential) {
      res.status(400).json({
        success: false,
        message: 'Google credential is required',
      });
      return;
    }

    const result = await loginWithGoogle(credential);

    res.cookie('customerAccessToken', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/',
      maxAge: 60 * 60 * 1000,
    });

    res.cookie('customerRefreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: 'Google login successful',
      data: {
        user: result.user,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'GOOGLE_CLIENT_ID_NOT_CONFIGURED') {
        res.status(500).json({
          success: false,
          message: 'Google authentication is not configured',
        });
        return;
      }

      if (
        error.message === 'INVALID_GOOGLE_TOKEN' ||
        error.message === 'INVALID_GOOGLE_ACCOUNT_DATA' ||
        error.message === 'GOOGLE_EMAIL_NOT_VERIFIED'
      ) {
        res.status(401).json({
          success: false,
          message: 'Google authentication failed',
        });
        return;
      }

      if (error.message === 'ACCOUNT_INACTIVE') {
        res.status(403).json({
          success: false,
          message: 'Your account is inactive',
        });
        return;
      }

      if (error.message === 'CUSTOMER_ACCESS_REQUIRED') {
        res.status(403).json({
          success: false,
          message: 'Customer access required',
        });
        return;
      }

      if (error.message === 'GOOGLE_ACCOUNT_LINK_REQUIRED') {
        res.status(409).json({
          success: false,
          message:
            'An account already exists with this email. Please sign in using your existing login method and link your Google account.',
        });
        return;
      }
    }

    console.error('GOOGLE LOGIN ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to complete Google login',
    });
  }
};
// ------------------------------------
// Refresh Customer Session
// ------------------------------------

export const refresh = async (req: Request, res: Response): Promise<void> => {
  try {
    const refreshToken = req.cookies?.customerRefreshToken;

    if (!refreshToken) {
      res.status(401).json({
        success: false,
        message: 'Refresh token is required',
      });
      return;
    }

    const result = await refreshCustomerSession(refreshToken);

    res.cookie('customerAccessToken', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/',
      maxAge: 60 * 60 * 1000,
    });

    res.cookie('customerRefreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: 'Session refreshed successfully',
    });
  } catch (error) {
    if (error instanceof Error) {
      if (
        error.message === 'INVALID_REFRESH_TOKEN' ||
        error.message === 'REFRESH_SESSION_NOT_FOUND' ||
        error.message === 'REFRESH_SESSION_REVOKED' ||
        error.message === 'REFRESH_TOKEN_EXPIRED'
      ) {
        res.clearCookie('adminAccessToken', {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
          path: '/',
        });

        res.clearCookie('adminRefreshToken', {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
          path: '/',
        });

        res.status(401).json({
          success: false,
          message: 'Invalid or expired refresh token',
        });

        return;
      }
    }

    console.error('CUSTOMER TOKEN REFRESH ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to refresh session',
    });
  }
};

// ------------------------------------
// Refresh Admin Session
// ------------------------------------

export const adminRefresh = async (req: Request, res: Response): Promise<void> => {
  try {
    const refreshToken = req.cookies?.adminRefreshToken;

    if (!refreshToken) {
      res.status(401).json({
        success: false,
        message: 'Refresh token is required',
      });
      return;
    }

    const result = await refreshAdminSession(refreshToken);

    res.cookie('adminAccessToken', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/',
      maxAge: 60 * 60 * 1000,
    });

    res.cookie('adminRefreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: 'Admin session refreshed successfully',
    });
  } catch (error) {
    if (error instanceof Error) {
      if (
        error.message === 'INVALID_REFRESH_TOKEN' ||
        error.message === 'REFRESH_SESSION_NOT_FOUND' ||
        error.message === 'REFRESH_SESSION_REVOKED' ||
        error.message === 'REFRESH_TOKEN_EXPIRED'
      ) {
        res.clearCookie('adminAccessToken', {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
          path: '/',
        });

        res.clearCookie('adminRefreshToken', {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
          path: '/',
        });

        res.status(401).json({
          success: false,
          message: 'Invalid or expired refresh token',
        });

        return;
      }
    }

    console.error('ADMIN TOKEN REFRESH ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to refresh admin session',
    });
  }
};

//current/getMe
export const getMe = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }
    const user = await User.findById(userId).select('-password');
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }
    if (!user.isActive) {
      res.status(403).json({ success: false, message: 'User account is inactive' });
      return;
    }
    res.status(200).json({
      success: true,
      message: 'Current user retrieved successfully',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
          isActive: user.isActive,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      },
    });
  } catch (error) {
    console.error('GET CURRENT USER ERROR:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve current user' });
  }
};
//current/getAdminMe
export const getAdminMe = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Admin authentication required',
      });
      return;
    }

    const user = await User.findById(userId).select('-password');

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'Admin user not found',
      });
      return;
    }

    if (user.role !== 'admin') {
      res.status(403).json({
        success: false,
        message: 'Admin access required',
      });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({
        success: false,
        message: 'Admin account is inactive',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Current admin retrieved successfully',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          profileImage: user.profileImage,
          isEmailVerified: user.isEmailVerified,
          isActive: user.isActive,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      },
    });
  } catch (error) {
    console.error('GET CURRENT ADMIN ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve current admin',
    });
  }
};

export const verifyEmail = async (req: Request, res: Response): Promise<void> => {
  try {
    const token = req.query.token;
    if (typeof token !== 'string' || !token) {
      res.status(400).json({ success: false, message: 'Verification token is required' });
      return;
    }
    const user = await verifyEmailVerificationToken(token);
    res.status(200).json({
      success: true,
      message: 'Email verified successfully',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
          isActive: user.isActive,
        },
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'INVALID_VERIFICATION_TOKEN') {
        res.status(400).json({ success: false, message: 'Invalid verification token' });
        return;
      }
      if (error.message === 'VERIFICATION_TOKEN_EXPIRED') {
        res.status(400).json({ success: false, message: 'Verification token has expired' });
        return;
      }
      if (error.message === 'USER_NOT_FOUND') {
        res.status(404).json({ success: false, message: 'User not found' });
        return;
      }
    }
    console.error('EMAIL VERIFICATION ERROR:', error);
    res
      .status(500)
      .json({ success: false, message: 'Something went wrong during email verification' });
  }
};
export const logout = async (req: Request, res: Response): Promise<void> => {
  try {
    const refreshToken = req.cookies?.customerRefreshToken;

    if (refreshToken) {
      await revokeRefreshSession(refreshToken);
    }
  } catch (error) {
    console.error('CUSTOMER LOGOUT SESSION REVOKE ERROR:', error);
  }

  res.clearCookie('customerAccessToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
  });

  res.clearCookie('customerRefreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
  });

  res.status(200).json({
    success: true,
    message: 'Logout successful',
  });
};

//admin logout
export const adminLogout = async (req: Request, res: Response): Promise<void> => {
  try {
    const refreshToken = req.cookies?.adminRefreshToken;

    if (refreshToken) {
      await revokeRefreshSession(refreshToken);
    }
  } catch (error) {
    console.error('ADMIN LOGOUT SESSION REVOKE ERROR:', error);
  }

  res.clearCookie('adminAccessToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
  });

  res.clearCookie('adminRefreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
  });

  res.status(200).json({
    success: true,
    message: 'Admin logout successful',
  });
};
// ------------------------------------
// Resend Verification Email
// ------------------------------------

export const resendVerification = async (req: Request, res: Response): Promise<void> => {
  try {
    const validatedData = resendVerificationSchema.parse(req.body);

    await resendVerificationEmail(validatedData);

    res.status(200).json({
      success: true,
      message: 'If an eligible account exists, a verification email has been sent.',
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'USER_NOT_FOUND') {
        // Keep the response identical to avoid email enumeration.
        res.status(200).json({
          success: true,
          message: 'If an eligible account exists, a verification email has been sent.',
        });
        return;
      }

      if (error.message === 'EMAIL_ALREADY_VERIFIED') {
        // Keep the response identical to avoid revealing account state.
        res.status(200).json({
          success: true,
          message: 'If an eligible account exists, a verification email has been sent.',
        });
        return;
      }

      if (error.message === 'ACCOUNT_INACTIVE') {
        // Do not reveal account state in production.
        res.status(200).json({
          success: true,
          message: 'If an eligible account exists, a verification email has been sent.',
        });
        return;
      }

      if (error.message === 'VERIFICATION_EMAIL_FAILED') {
        res.status(500).json({
          success: false,
          message: 'Verification email could not be sent.',
        });
        return;
      }

      res.status(400).json({
        success: false,
        message: error.message,
      });

      return;
    }

    res.status(500).json({
      success: false,
      message: 'Something went wrong',
    });
  }
};

export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const validatedData = forgotPasswordSchema.parse(req.body);

    await forgotPasswordService(validatedData);

    res.status(200).json({
      success: true,
      message: 'If an eligible account exists, a password reset email has been sent.',
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'PASSWORD_RESET_EMAIL_FAILED') {
        res.status(500).json({
          success: false,
          message: 'Unable to process your request right now. Please try again later.',
        });
        return;
      }

      res.status(400).json({
        success: false,
        message: error.message,
      });

      return;
    }

    res.status(500).json({
      success: false,
      message: 'Something went wrong',
    });
  }
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const validatedData = resetPasswordSchema.parse(req.body);

    await resetPasswordService(validatedData);

    res.status(200).json({
      success: true,
      message: 'Password reset successful. You can now log in with your new password.',
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'INVALID_PASSWORD_RESET_TOKEN') {
        res.status(400).json({
          success: false,
          message: 'Invalid password reset link.',
        });
        return;
      }

      if (error.message === 'PASSWORD_RESET_TOKEN_EXPIRED') {
        res.status(400).json({
          success: false,
          message: 'Password reset link has expired.',
        });
        return;
      }

      if (error.message === 'USER_NOT_FOUND') {
        res.status(400).json({
          success: false,
          message: 'Unable to reset password.',
        });
        return;
      }

      res.status(400).json({
        success: false,
        message: error.message,
      });

      return;
    }

    res.status(500).json({
      success: false,
      message: 'Something went wrong',
    });
  }
};
