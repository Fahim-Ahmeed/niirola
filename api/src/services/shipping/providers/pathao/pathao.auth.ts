import type { ShippingProviderConfig } from '../../shipping-provider';

export interface PathaoAuthConfig {
  baseUrl: string;
  accessToken: string;
  storeId: number;
}

interface CachedToken {
  accessToken: string;
  expiresAt: number;
}

/*
 * Module-level cache: the factory creates a new PathaoAdapter
 * (and PathaoAuth) per call, so the cache must outlive instances.
 */
const TOKEN_CACHE = new Map<string, CachedToken>();
const TOKEN_INFLIGHT = new Map<string, Promise<string>>();

const TOKEN_REQUEST_TIMEOUT_MS = 15_000;
const TOKEN_EXPIRY_SAFETY_MS = 60 * 60 * 1000;
const DEFAULT_TOKEN_TTL_SECONDS = 5 * 24 * 60 * 60;

/**
 * Pathao-specific authentication/configuration boundary.
 *
 * If clientId/clientSecret/username/password are configured,
 * tokens are issued and refreshed automatically.
 * Otherwise the static accessToken from CourierProvider is used.
 */
class PathaoAuth {
  private readonly config: ShippingProviderConfig;

  constructor(config: ShippingProviderConfig) {
    this.config = config;
  }

  getConfig(): PathaoAuthConfig {
    const baseUrl = this.config.baseUrl?.trim();

    const accessToken = this.config.accessToken?.trim();

    const storeId = Number(this.config.storeId);

    if (!baseUrl) {
      throw new Error('Pathao base URL is not configured');
    }

    if (!accessToken) {
      throw new Error('Pathao access token is not configured');
    }

    if (!Number.isInteger(storeId) || storeId <= 0) {
      throw new Error('Pathao store ID is not configured correctly');
    }

    return {
      baseUrl,
      accessToken,
      storeId,
    };
  }

  getAuthorizationHeader(): string {
    const { accessToken } = this.getConfig();

    return `Bearer ${accessToken}`;
  }

  /* No longer depends on a static access token. */
  getStoreId(): number {
    const storeId = Number(this.config.storeId);

    if (!Number.isInteger(storeId) || storeId <= 0) {
      throw new Error('Pathao store ID is not configured correctly');
    }

    return storeId;
  }

  getBaseUrl(): string {
    const baseUrl = this.config.baseUrl?.trim();

    if (!baseUrl) {
      throw new Error('Pathao base URL is not configured');
    }

    return baseUrl;
  }

  canIssueToken(): boolean {
    return Boolean(
      this.config.clientId?.trim() &&
        this.config.clientSecret?.trim() &&
        this.config.username?.trim() &&
        this.config.password,
    );
  }

  private getCacheKey(): string {
    return `${this.getBaseUrl()}|${this.config.clientId?.trim()}|${this.config.username?.trim()}`;
  }

  invalidateToken(): void {
    TOKEN_CACHE.delete(this.getCacheKey());
  }

  /**
   * Returns a valid access token.
   *
   * forceRefresh: used after a 401 from Pathao.
   */
  async getAccessToken(options?: { forceRefresh?: boolean }): Promise<string> {
    if (!this.canIssueToken()) {
      return this.getConfig().accessToken;
    }

    const key = this.getCacheKey();

    if (!options?.forceRefresh) {
      const cached = TOKEN_CACHE.get(key);

      if (cached && cached.expiresAt > Date.now()) {
        return cached.accessToken;
      }
    }

    const inflight = TOKEN_INFLIGHT.get(key);

    if (inflight) {
      return inflight;
    }

    const request = this.issueToken(key).finally(() => {
      TOKEN_INFLIGHT.delete(key);
    });

    TOKEN_INFLIGHT.set(key, request);

    return request;
  }

  private async issueToken(cacheKey: string): Promise<string> {
    const url = `${this.getBaseUrl().replace(/\/+$/, '')}/aladdin/api/v1/issue-token`;

    let response: Response;

    try {
      response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          client_id: this.config.clientId?.trim(),
          client_secret: this.config.clientSecret?.trim(),
          username: this.config.username?.trim(),
          password: this.config.password,
          grant_type: 'password',
        }),
        signal: AbortSignal.timeout(TOKEN_REQUEST_TIMEOUT_MS),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown network error';

      throw new Error(`PATHAO_TOKEN_REQUEST_FAILED: ${message}`);
    }

    const body = (await response.json().catch(() => null)) as {
      access_token?: string;
      expires_in?: number;
      message?: string;
    } | null;

    if (!response.ok || !body?.access_token) {
      throw new Error(`PATHAO_TOKEN_ISSUE_FAILED: ${body?.message ?? `status ${response.status}`}`);
    }

    const ttlMs =
      (typeof body.expires_in === 'number' && body.expires_in > 0
        ? body.expires_in
        : DEFAULT_TOKEN_TTL_SECONDS) * 1000;

    TOKEN_CACHE.set(cacheKey, {
      accessToken: body.access_token,
      expiresAt: Date.now() + Math.max(ttlMs - TOKEN_EXPIRY_SAFETY_MS, ttlMs / 2),
    });

    return body.access_token;
  }
}

export { PathaoAuth };