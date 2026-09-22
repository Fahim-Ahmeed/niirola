import 'dotenv/config';

const port = Number(process.env.PORT) || 5000;

export const env = {
  port,

  nodeEnv: process.env.NODE_ENV || 'development',

  mongodbUri: process.env.MONGODB_URI || '',

  // ------------------------------------
  // JWT
  // ------------------------------------

  jwtSecret: process.env.JWT_SECRET || '',

  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',

  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || '',

  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',

  // ------------------------------------
  // Apps
  // ------------------------------------

  customerAppUrl: process.env.CUSTOMER_APP_URL || '',

  adminAppUrl: process.env.ADMIN_APP_URL || '',

  corsAllowedOrigins:
    process.env.CORS_ALLOWED_ORIGINS?.split(',')
      .map((origin) => origin.trim())
      .filter(Boolean) || [],

  // ------------------------------------
  // Email Verification
  // ------------------------------------

  emailVerificationExpiresMinutes: Number(process.env.EMAIL_VERIFICATION_EXPIRES_MINUTES) || 15,

  resendApiKey: process.env.RESEND_API_KEY || '',

  // ------------------------------------
  // Password Reset
  // ------------------------------------

  passwordResetExpiresMinutes: Number(process.env.PASSWORD_RESET_EXPIRES_MINUTES) || 15,

  // ------------------------------------
  // Google
  // ------------------------------------

  googleClientId: process.env.GOOGLE_CLIENT_ID || '',

  // ------------------------------------
  // Payment
  // ------------------------------------

  sslcommerzStoreId: process.env.SSLCOMMERZ_STORE_ID || '',

  sslcommerzStorePassword: process.env.SSLCOMMERZ_STORE_PASSWORD || '',

  sslcommerzIsLive: process.env.SSLCOMMERZ_IS_LIVE === 'true',

  apiBaseUrl: process.env.API_BASE_URL || '',

  paymentSuccessUrl: process.env.PAYMENT_SUCCESS_URL || '',

  paymentFailUrl: process.env.PAYMENT_FAIL_URL || '',

  paymentCancelUrl: process.env.PAYMENT_CANCEL_URL || '',

  paymentIpnUrl: process.env.PAYMENT_IPN_URL || '',

  // ------------------------------------
  // Cloudinary
  // ------------------------------------

  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',

  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',

  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',

  // ------------------------------------
  // Pathao
  // ------------------------------------

  pathaoBaseUrl: process.env.PATHAO_BASE_URL || '',

  pathaoClientId: process.env.PATHAO_CLIENT_ID || '',

  pathaoClientSecret: process.env.PATHAO_CLIENT_SECRET || '',

  pathaoAccessToken: process.env.PATHAO_ACCESS_TOKEN || '',

  pathaoStoreId: process.env.PATHAO_STORE_ID || '',

  pathaoWebhookSecret: process.env.PATHAO_WEBHOOK_SECRET || '',

  // ------------------------------------
  // Steadfast
  // ------------------------------------

  steadfastBaseUrl: process.env.STEADFAST_BASE_URL || '',

  steadfastApiKey: process.env.STEADFAST_API_KEY || '',

  steadfastSecretKey: process.env.STEADFAST_SECRET_KEY || '',

  steadfastWebhookSecret: process.env.STEADFAST_WEBHOOK_SECRET || '',

  // ------------------------------------
  // REDX
  // ------------------------------------

  redxBaseUrl: process.env.REDX_BASE_URL || '',

  redxApiKey: process.env.REDX_API_KEY || '',

  redxWebhookSecret: process.env.REDX_WEBHOOK_SECRET || '',

  // ------------------------------------
  // Paperfly
  // ------------------------------------

  paperflyBaseUrl: process.env.PAPERFLY_BASE_URL || '',

  paperflyApiKey: process.env.PAPERFLY_API_KEY || '',

  paperflySecretKey: process.env.PAPERFLY_SECRET_KEY || '',

  paperflyWebhookSecret: process.env.PAPERFLY_WEBHOOK_SECRET || '',
} as const;
