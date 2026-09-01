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

  sslcommerzStoreId: process.env.SSLCOMMERZ_STORE_ID || '',

  sslcommerzStorePassword: process.env.SSLCOMMERZ_STORE_PASSWORD || '',

  sslcommerzIsLive: process.env.SSLCOMMERZ_IS_LIVE === 'true',

  apiBaseUrl: process.env.API_BASE_URL || '',

  paymentSuccessUrl: process.env.PAYMENT_SUCCESS_URL || '',

  paymentFailUrl: process.env.PAYMENT_FAIL_URL || '',

  paymentCancelUrl: process.env.PAYMENT_CANCEL_URL || '',

  paymentIpnUrl: process.env.PAYMENT_IPN_URL || '',
  // Cloudinary
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',

  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',

  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',
} as const;
