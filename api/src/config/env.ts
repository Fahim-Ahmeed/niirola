import 'dotenv/config';

const port = Number(process.env.PORT) || 5000;

export const env = {
  port,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  customerAppUrl: process.env.CUSTOMER_APP_URL || '',
  adminAppUrl: process.env.ADMIN_APP_URL || '',
  corsAllowedOrigins:
    process.env.CORS_ALLOWED_ORIGINS?.split(',').map((origin) => origin.trim()) || [],
  emailVerificationExpiresMinutes: Number(process.env.EMAIL_VERIFICATION_EXPIRES_MINUTES) || 15,
  resendApiKey: process.env.RESEND_API_KEY || '',
  passwordResetExpiresMinutes: Number(process.env.PASSWORD_RESET_EXPIRES_MINUTES) || 15,
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
} as const;
