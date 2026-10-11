
import { describe, expect, it } from 'vitest';

import {
  updateCourierProviderCredentialsSchema,
} from './courier-provider.validators';

describe('updateCourierProviderCredentialsSchema', () => {
  it('normalizes blank credentials to undefined', () => {
    const result = updateCourierProviderCredentialsSchema.safeParse({
      apiKey: '',
      apiSecret: '   ',
      clientId: '',
      clientSecret: '',
      username: '',
      password: '',
      accessToken: '',
      storeId: '',
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.apiKey).toBeUndefined();
      expect(result.data.apiSecret).toBeUndefined();
      expect(result.data.clientId).toBeUndefined();
      expect(result.data.clientSecret).toBeUndefined();
      expect(result.data.username).toBeUndefined();
      expect(result.data.password).toBeUndefined();
      expect(result.data.accessToken).toBeUndefined();
      expect(result.data.storeId).toBeUndefined();
    }
  });

  it('accepts valid credential values', () => {
    const result = updateCourierProviderCredentialsSchema.safeParse({
      clientId: 'test-client-id',
      clientSecret: 'test-client-secret',
      storeId: '12345',
      environment: 'sandbox',
      baseUrl: 'https://example.com',
    });

    expect(result.success).toBe(true);
  });

  it('rejects an invalid base URL', () => {
    const result = updateCourierProviderCredentialsSchema.safeParse({
      baseUrl: 'not-a-url',
    });

    expect(result.success).toBe(false);
  });

  it('rejects an unsupported environment', () => {
    const result = updateCourierProviderCredentialsSchema.safeParse({
      environment: 'staging',
    });

    expect(result.success).toBe(false);
  });
});
