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

const baseQueryWithErrorHandling: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  return rawBaseQuery(args, api, extraOptions);
};

export const baseApi = createApi({
  reducerPath: 'adminApi',

  baseQuery: baseQueryWithErrorHandling,

  tagTypes: [
    'Product',
    'ProductVariant',

    'Category',
    'Brand',

    'Order',
    'Inventory',
    'Review',
    'User',
    'Banner',
    'Media',
    'Shipping',
    'Payment',
  ],

  endpoints: () => ({}),
});
