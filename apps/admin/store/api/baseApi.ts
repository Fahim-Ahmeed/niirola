import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_URL,
  credentials: 'include',
});

let refreshPromise: ReturnType<typeof rawBaseQuery> | null = null;

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {

  //temp
  console.log('BASE QUERY CALLED:', args);
  let result = await rawBaseQuery(args, api, extraOptions);
  console.log('BASE QUERY RESULT:', {
    args,
    result,
  });

  if (result.error?.status !== 401) {
    return result;
  }
  /*
   * If the request did not fail with 401,
   * return the result normally.
   */
  if (result.error?.status !== 401) {
    return result;
  }

  /*
   * Never try to refresh the refresh endpoint itself.
   */
  const requestUrl = typeof args === 'string' ? args : args.url;

  if (requestUrl === '/auth/admin/refresh') {
    return result;
  }

  /*
   * Prevent multiple simultaneous refresh requests.
   *
   * If several admin API requests receive 401
   * at the same time, they wait for the same
   * refresh request.
   */
  if (!refreshPromise) {
    refreshPromise = rawBaseQuery(
      {
        url: '/auth/admin/refresh',
        method: 'POST',
      },
      api,
      extraOptions,
    );
  }

  const refreshResult = await refreshPromise;

  refreshPromise = null;

  /*
   * Refresh succeeded.
   *
   * The backend has issued new admin
   * access + refresh token cookies.
   *
   * Retry the original request.
   */
  if (!refreshResult.error) {
    result = await rawBaseQuery(args, api, extraOptions);

    return result;
  }

  /*
   * Refresh failed.
   *
   * The admin session can no longer be recovered.
   * Admin AuthContext listens for this event and
   * handles clearing the user + redirecting to login.
   */
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('auth:admin-session-expired'));
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'adminApi',

  baseQuery: baseQueryWithReauth,

  tagTypes: [
    'Product',
    'ProductVariant',

    'Category',
    'Brand',
    'Bundle',
    'StorefrontSettings',
    'AppearanceOverride',
    'Order',
    'Inventory',
    'Review',
    'User',
    'Banners',
    'Media',
    'Shipping',
    'Shipment',
    'Payment',
  ],

  endpoints: () => ({}),
});
