export type CourierProviderEnvironment = 'sandbox' | 'production';

export interface CourierProviderLogo {
  mediaId?: string;
  url?: string;
  publicId?: string;
}

export interface CourierProviderApiConfig {
  baseUrl?: string;
  environment?: CourierProviderEnvironment;
}

export interface CourierProvider {
  _id: string;
  name: string;
  code: string;
  description?: string;

  logo?: CourierProviderLogo;

  supportsCOD: boolean;
  supportsTracking: boolean;
  supportsWebhook: boolean;

  priority: number;
  autoAssignmentEnabled: boolean;
  isActive: boolean;

  apiConfig?: CourierProviderApiConfig;
  settings?: Record<string, unknown>;

  createdAt: string;
  updatedAt: string;
}

export interface CourierProviderCredentialsStatus {
  baseUrl?: string;
  environment?: CourierProviderEnvironment;

  hasApiKey: boolean;
  hasApiSecret: boolean;
  hasUsername: boolean;
  hasPassword: boolean;
  hasClientId: boolean;
  hasClientSecret: boolean;
  hasAccessToken: boolean;
  hasStoreId: boolean;
}
export interface CourierProviderCredentialsApiConfig
  extends CourierProviderApiConfig {
  apiKey?: string;
  apiSecret?: string;
  clientId?: string;
  clientSecret?: string;
  username?: string;
  password?: string;
  storeId?: string;
  accessToken?: string;
}

export interface CourierProviderCredentialsApiResponse
  extends Omit<CourierProvider, 'apiConfig'> {
  apiConfig?: CourierProviderCredentialsApiConfig;
}

export interface CourierProviderCredentialsApiResponse
  extends Omit<CourierProvider, 'apiConfig'> {
  apiConfig?: CourierProviderCredentialsApiConfig;
}
export interface CreateCourierProviderPayload {
  name: string;
  code: string;
  description?: string;

  logo?: CourierProviderLogo;

  supportsCOD?: boolean;
  supportsTracking?: boolean;
  supportsWebhook?: boolean;

  priority?: number;
  autoAssignmentEnabled?: boolean;
  isActive?: boolean;

  apiConfig?: {
    baseUrl?: string;
    environment?: CourierProviderEnvironment;
  };

  settings?: Record<string, unknown>;
}

export interface UpdateCourierProviderPayload {
  name?: string;
  code?: string;
  description?: string;

  logo?: CourierProviderLogo;

  supportsCOD?: boolean;
  supportsTracking?: boolean;
  supportsWebhook?: boolean;

  priority?: number;
  autoAssignmentEnabled?: boolean;
  isActive?: boolean;

  apiConfig?: {
    baseUrl?: string;
    environment?: CourierProviderEnvironment;
  };

  settings?: Record<string, unknown>;
}

export interface UpdateCourierProviderCredentialsPayload {
  baseUrl?: string;
  apiKey?: string;
  apiSecret?: string;
  clientId?: string;
  clientSecret?: string;
  username?: string;
  password?: string;
  storeId?: string;
  accessToken?: string;
  environment?: CourierProviderEnvironment;
}

export interface CourierProviderCredentials {
  baseUrl?: string;
  apiKey?: string;
  apiSecret?: string;
  clientId?: string;
  clientSecret?: string;
  username?: string;
  password?: string;
  storeId?: string;
  accessToken?: string;
  environment?: CourierProviderEnvironment;
}

export interface ToggleCourierProviderStatusPayload {
  isActive: boolean;
}
