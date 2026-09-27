import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_URL,
  credentials: "include",
});

let refreshPromise: ReturnType<typeof rawBaseQuery> | null = null;
const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions
) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error?.status !== 401) {
    return result;
  }

  /*
   * Never try to refresh the refresh endpoint itself.
   */
  const requestUrl = typeof args === "string" ? args : args.url;

  if (requestUrl === "/auth/refresh") {
    return result;
  }

  /*
   * Prevent multiple simultaneous refresh requests.
   *
   * If several API requests receive 401 at the same time,
   * they all wait for the same refresh request.
   */
  if (!refreshPromise) {
    refreshPromise = rawBaseQuery(
      {
        url: "/auth/refresh",
        method: "POST",
      },
      api,
      extraOptions
    );
  }
  const refreshResult = await refreshPromise;

  refreshPromise = null;

  if (!refreshResult.error) {
    result = await rawBaseQuery(args, api, extraOptions);

    return result;
  }

  /*
   * Refresh failed.
   * The session is no longer recoverable.
   *
   * AuthContext will listen for this event and
   * clear the user + redirect to login.
   */
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("auth:session-expired"));
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: "api",

  baseQuery: baseQueryWithReauth,

  tagTypes: [
    "Product",
    "Category",
    "Brand",
    "Bundle",
    "Banners",
    "Cart",
    "Wishlist",
    "Order",
    "User",
    "Address",
    "Payment",
    "Checkout",
    "Location",
  ],

  endpoints: () => ({}),
});
