import { Router } from 'express';
import { checkLoginAttempt } from '../middlewares/login-attempt.middleware';
import {
  register,
  login,
  adminLogin,
  googleLogin,
  getMe,
  getAdminMe,
  adminLogout,
  refresh,
  adminRefresh,
  verifyEmail,
  logout,
  resendVerification,
  forgotPassword,
  resetPassword,
} from '../controllers/auth.controller';

import { authMiddleware } from '../middlewares/auth.middleware';

import {
  loginRateLimiter,
  googleLoginRateLimiter,
  registerRateLimiter,
  resendVerificationRateLimiter,
  forgotPasswordRateLimiter,
  resetPasswordRateLimiter,
} from '../middlewares/rate-limit.middleware';
import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';
const router = Router();
router.post('/admin/login', loginRateLimiter, checkLoginAttempt, adminLogin);
router.post('/admin/refresh', adminRefresh);
router.post('/register', registerRateLimiter, register);

router.post('/login', loginRateLimiter, checkLoginAttempt, login);
router.post('/refresh', refresh);
router.post('/google', googleLoginRateLimiter, googleLogin);
router.get('/me', authMiddleware, getMe);
router.get('/admin/me', adminAuthMiddleware, getAdminMe);
router.post('/admin/logout', adminAuthMiddleware, adminLogout);

router.get('/verify-email', verifyEmail);

router.post('/resend-verification', resendVerificationRateLimiter, resendVerification);

router.post('/forgot-password', forgotPasswordRateLimiter, forgotPassword);

router.post('/reset-password', resetPasswordRateLimiter, resetPassword);

router.post('/logout', logout);

export default router;
