
import { baseApi } from '@/store/api/baseApi';

import type {
    AdminShipment,
    ShipmentApiResponse,
    ShipmentsApiResponse,
    ShipmentsQuery,
    ShipmentsResponse,
    UpdateShipmentStatusPayload,
    UpdateShipmentTrackingNumberPayload,
} from '../types/shipment.types';

export const shipmentApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getAdminShipments: builder.query<ShipmentsResponse, ShipmentsQuery>({
            query: ({ page, limit, status, courierProviderId }) => ({
                url: '/shipments',
                method: 'GET',
                params: {
                    page,
                    limit,
                    ...(status ? { status } : {}),
                    ...(courierProviderId ? { courierProviderId } : {}),
                },
            }),

            transformResponse: (
                response: ShipmentsApiResponse,
            ): ShipmentsResponse => ({
                items: response.data,
                pagination: response.pagination,
            }),

            providesTags: (result) =>
                result
                    ? [
                        ...result.items.map((shipment) => ({
                            type: 'Shipment' as const,
                            id: shipment._id,
                        })),
                        { type: 'Shipment' as const, id: 'LIST' },
                    ]
                    : [{ type: 'Shipment' as const, id: 'LIST' }],
        }),

        getAdminShipmentById: builder.query<AdminShipment, string>({
            query: (id) => ({
                url: `/shipments/${id}`,
                method: 'GET',
            }),

            transformResponse: (response: ShipmentApiResponse) =>
                response.data,

            providesTags: (_result, _error, id) => [
                { type: 'Shipment', id },
            ],
        }),

        updateAdminShipmentStatus: builder.mutation<
            AdminShipment,
            { id: string; body: UpdateShipmentStatusPayload }
        >({
            query: ({ id, body }) => ({
                url: `/shipments/${id}/status`,
                method: 'PATCH',
                body,
            }),

            transformResponse: (response: ShipmentApiResponse) =>
                response.data,

            invalidatesTags: (_result, _error, { id }) => [
                { type: 'Shipment', id },
                { type: 'Shipment', id: 'LIST' },
                { type: 'Order', id: 'LIST' },
            ],
        }),

        updateAdminShipmentTrackingNumber: builder.mutation<
            AdminShipment,
            { id: string; body: UpdateShipmentTrackingNumberPayload }
        >({
            query: ({ id, body }) => ({
                url: `/shipments/${id}/tracking-number`,
                method: 'PATCH',
                body,
            }),

            transformResponse: (response: ShipmentApiResponse) =>
                response.data,

            invalidatesTags: (_result, _error, { id }) => [
                { type: 'Shipment', id },
                { type: 'Shipment', id: 'LIST' },
                { type: 'Order', id: 'LIST' },
            ],
        }),
    }),
});

export const {
    useGetAdminShipmentsQuery,
    useGetAdminShipmentByIdQuery,
    useUpdateAdminShipmentStatusMutation,
    useUpdateAdminShipmentTrackingNumberMutation,
} = shipmentApi;
