'use client';

import { useState } from 'react';

import { useGetAdminShipmentsQuery } from '../api/shipmentApi';

import type { ShipmentStatus } from '../types/shipment.types';

const DEFAULT_LIMIT = 10;

export const useShipments = () => {
    const [status, setStatus] = useState<ShipmentStatus | 'all'>('all');
    const [page, setPage] = useState(1);

    const query = useGetAdminShipmentsQuery({
        page,
        limit: DEFAULT_LIMIT,
        status: status === 'all' ? undefined : status,
    });

    const handleStatusChange = (value: ShipmentStatus | 'all') => {
        setStatus(value);
        setPage(1);
    };

    const handlePageChange = (value: number) => {
        if (Number.isInteger(value) && value >= 1) {
            setPage(value);
        }
    };

    return {
        shipments: query.data?.items ?? [],
        pagination: query.data?.pagination,
        isLoading: query.isLoading,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,

        status,
        setStatus: handleStatusChange,

        page,
        setPage: handlePageChange,
        limit: DEFAULT_LIMIT,
    };
};
