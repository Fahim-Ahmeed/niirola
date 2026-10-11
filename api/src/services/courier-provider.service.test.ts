
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../models/courier-provider.model', () => ({
  CourierProvider: {
    findById: vi.fn(),
  },
}));

import { CourierProvider } from '../models/courier-provider.model';
import { updateCourierProviderCredentials } from './courier-provider.service';
import { updateCourierProviderCredentialsSchema } from '../validators/courier-provider.validators';

const findByIdMock = CourierProvider.findById as unknown as ReturnType<
  typeof vi.fn
>;

const providerId = '507f1f77bcf86cd799439011';

describe('updateCourierProviderCredentials', () => {
  let mockSet: ReturnType<typeof vi.fn>;
  let mockSave: ReturnType<typeof vi.fn>;
  let mockProvider: {
    _id: string;
    set: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockSet = vi.fn();
    mockSave = vi.fn().mockResolvedValue(undefined);

    mockProvider = {
      _id: providerId,
      set: mockSet,
      save: mockSave,
    };
  });

  it('preserves existing credentials when blank values are submitted', async () => {
    const parsed = updateCourierProviderCredentialsSchema.safeParse({
      clientSecret: '   ',
      password: '',
      baseUrl: 'https://example.com',
    });

    expect(parsed.success).toBe(true);

    if (!parsed.success) {
      return;
    }

    const selectMock = vi.fn().mockResolvedValue(mockProvider);
    const publicProvider = { _id: providerId };

    findByIdMock
      .mockReturnValueOnce({ select: selectMock })
      .mockResolvedValueOnce(publicProvider);

    const result = await updateCourierProviderCredentials(
      providerId,
      parsed.data,
    );

    expect(selectMock).toHaveBeenCalledOnce();

    expect(mockSet).toHaveBeenCalledWith(
      'apiConfig.baseUrl',
      'https://example.com',
    );

    expect(mockSet).not.toHaveBeenCalledWith(
      'apiConfig.clientSecret',
      '',
    );

    expect(mockSet).not.toHaveBeenCalledWith(
      'apiConfig.password',
      '',
    );

    expect(mockSave).toHaveBeenCalledOnce();
    expect(result).toBe(publicProvider);
  });

  it('updates a credential when a nonblank value is provided', async () => {
    const parsed = updateCourierProviderCredentialsSchema.safeParse({
      clientSecret: 'test-client-secret',
    });

    expect(parsed.success).toBe(true);

    if (!parsed.success) {
      return;
    }

    const selectMock = vi.fn().mockResolvedValue(mockProvider);
    const publicProvider = { _id: providerId };

    findByIdMock
      .mockReturnValueOnce({ select: selectMock })
      .mockResolvedValueOnce(publicProvider);

    await updateCourierProviderCredentials(providerId, parsed.data);

    expect(mockSet).toHaveBeenCalledWith(
      'apiConfig.clientSecret',
      'test-client-secret',
    );

    expect(mockSave).toHaveBeenCalledOnce();
  });
});
