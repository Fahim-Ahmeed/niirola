import { env } from './env';

export const shippingConfig = {
  pathao: {
    baseUrl: env.pathaoBaseUrl,
    clientId: env.pathaoClientId,
    clientSecret: env.pathaoClientSecret,
    accessToken: env.pathaoAccessToken,
    storeId: env.pathaoStoreId,
    webhookSecret: env.pathaoWebhookSecret,
  },

  steadfast: {
    baseUrl: env.steadfastBaseUrl,
    apiKey: env.steadfastApiKey,
    secretKey: env.steadfastSecretKey,
    webhookSecret: env.steadfastWebhookSecret,
  },

  redx: {
    baseUrl: env.redxBaseUrl,
    apiKey: env.redxApiKey,
    webhookSecret: env.redxWebhookSecret,
  },

  paperfly: {
    baseUrl: env.paperflyBaseUrl,
    apiKey: env.paperflyApiKey,
    secretKey: env.paperflySecretKey,
    webhookSecret: env.paperflyWebhookSecret,
  },
} as const;
