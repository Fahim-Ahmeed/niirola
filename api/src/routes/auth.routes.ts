import { Router } from 'express';
import {
  register,
  login,
  getMe,
  verifyEmail,
  logout,
  resendVerification,
  forgotPassword,
  resetPassword,
} from '../controllers/auth.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();
router.post('/register', register);
router.post('/login', login);
router.get('/me', authMiddleware, getMe);
router.get('/verify-email', verifyEmail);
router.post('/resend-verification', resendVerification);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/logout', logout);
export default router;
