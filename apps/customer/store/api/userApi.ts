import { baseApi } from "./baseApi";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: "customer" | "admin";
  authProvider: "local" | "google";
  profileImage?: {
    url?: string;
    publicId?: string;
  };
  isEmailVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfileInput {
  name: string;
}

export interface AddressSummary {
  _id: string;
  user: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  addressLine: string;
  postalCode?: string;
  label: "Home" | "Office" | "Other";
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RecentOrderItem {
  product: string;
  variant: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
}


export interface RecentOrder {
  _id: string;
  orderNumber: string;
  user: string;

  items: RecentOrderItem[];

  shippingAddress: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    division: string;
    district: string;
    area: string;
    addressLine: string;
    postalCode?: string;
  };

  shippingZone: string;

  deliveryCharge: number;

  estimatedDelivery: {
    minDays: number;
    maxDays: number;
  } | null;

  subtotal: number;
  totalAmount: number;

  status: "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";

  createdAt: string;
  updatedAt: string;
}


export interface ProfileOverview {
  user: UserProfile;

  summary: {
    orders: number;
    processingOrders: number;
    deliveredOrders: number;
    cancelledOrders: number;
    wishlistItems: number;
    addresses: number;
  };

  defaultAddress: AddressSummary | null;

  recentOrder: RecentOrder | null;
}

interface UserResponse {
  success: boolean;
  message: string;
  data: {
    user: UserProfile;
  };
}

interface ProfileOverviewResponse {
  success: boolean;
  message: string;
  data: ProfileOverview;
}

interface UpdateProfileResponse {
  success: boolean;
  message: string;
  data: {
    user: UserProfile;
  };
}

export const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMe: builder.query<UserProfile, void>({
      query: () => "/user/me",

      transformResponse: (response: UserResponse) => {
        return response.data.user;
      },

      providesTags: ["User"],
    }),

    getProfileOverview: builder.query<ProfileOverview, void>({
      query: () => "/user/me/overview",

      transformResponse: (response: ProfileOverviewResponse) => {
        return response.data;
      },

      providesTags: ["User"],
    }),

    updateProfile: builder.mutation<UserProfile, UpdateProfileInput>({
      query: (data) => ({
        url: "/user/me",
        method: "PATCH",
        body: data,
      }),

      transformResponse: (response: UpdateProfileResponse) => {
        return response.data.user;
      },

      invalidatesTags: ["User"],
    }),
  }),

  overrideExisting: false,
});

export const { useGetMeQuery, useGetProfileOverviewQuery, useUpdateProfileMutation } = userApi;
