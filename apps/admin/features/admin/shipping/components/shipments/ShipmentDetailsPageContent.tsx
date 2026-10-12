
'use client';

import {  useState } from 'react';
import Link from 'next/link';
import {
    ArrowLeft,
    CalendarClock,
    CheckCircle2,
    Clock,
    Package,
    RefreshCw,
    Save,
    Truck,
} from 'lucide-react';

import {
    useGetAdminShipmentByIdQuery,
    useUpdateAdminShipmentStatusMutation,
    useUpdateAdminShipmentTrackingNumberMutation,
} from '@/features/admin/shipping/api/shipmentApi';

import type {
    ShipmentStatus,
} from '@/features/admin/shipping/types/shipment.types';

const ALLOWED_STATUS_TRANSITIONS: Record<
    ShipmentStatus,
    ShipmentStatus[]
> = {
    pending: ['cancelled', 'failed'],
    created: ['picked_up', 'cancelled', 'failed'],
    picked_up: ['in_transit', 'failed', 'returned'],
    in_transit: ['out_for_delivery', 'failed', 'returned'],
    out_for_delivery: ['delivered', 'failed', 'returned'],
    delivered: [],
    cancelled: [],
    returned: [],
    failed: [],
};

const TERMINAL_STATUSES: ShipmentStatus[] = [
    'delivered',
    'cancelled',
    'returned',
    'failed',
];

const STATUS_LABELS: Record<ShipmentStatus, string> = {
    pending: 'Pending',
    created: 'Created',
    picked_up: 'Picked up',
    in_transit: 'In transit',
    out_for_delivery: 'Out for delivery',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    returned: 'Returned',
    failed: 'Failed',
};

const STATUS_STYLES: Record<ShipmentStatus, string> = {
    pending: 'bg-amber-50 text-amber-700 ring-amber-200',
    created: 'bg-blue-50 text-blue-700 ring-blue-200',
    picked_up: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
    in_transit: 'bg-sky-50 text-sky-700 ring-sky-200',
    out_for_delivery: 'bg-violet-50 text-violet-700 ring-violet-200',
    delivered: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    cancelled: 'bg-gray-100 text-gray-700 ring-gray-200',
    returned: 'bg-orange-50 text-orange-700 ring-orange-200',
    failed: 'bg-red-50 text-red-700 ring-red-200',
};

const inputClassName =
    'mt-1.5 w-full rounded-lg border border-[#DDE5DF] bg-white px-3 py-2.5 text-sm text-[#263A31] outline-none transition placeholder:text-[#8A988F] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400';

const cardClassName =
    'rounded-2xl border border-[#DDE5DF] bg-white p-5 shadow-sm';

function formatDate(value?: string) {
    if (!value) return '—';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '—';

    return new Intl.DateTimeFormat('en-BD', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(date);
}

function formatMoney(value?: number) {
    if (value === undefined || value === null) return '—';

    return new Intl.NumberFormat('en-BD', {
        style: 'currency',
        currency: 'BDT',
        maximumFractionDigits: 2,
    }).format(value);
}

function getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
        return error.message;
    }

    if (typeof error === 'object' && error !== null) {
        const apiError = error as {
            data?: { message?: string };
            message?: string;
        };

        return (
            apiError.data?.message ||
            apiError.message ||
            'Something went wrong. Please try again.'
        );
    }

    return 'Something went wrong. Please try again.';
}

function isPopulated<T extends { _id: string }>(
    value: T | string | null | undefined,
): value is T {
    return typeof value === 'object' && value !== null && '_id' in value;
}

function DetailItem({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-[#8A988F]">
                {label}
            </p>
            <p className="mt-1 break-words text-sm font-medium text-[#263A31]">
                {value || '—'}
            </p>
        </div>
    );
}

function SectionTitle({
    icon,
    title,
    description,
}: {
    icon: React.ReactNode;
    title: string;
    description?: string;
}) {
    return (
        <div className="mb-5 flex items-start gap-3">
            <div className="rounded-xl bg-[#E8F1EC] p-2 text-[#1F5C45]">
                {icon}
            </div>

            <div>
                <h2 className="font-semibold text-[#263A31]">{title}</h2>
                {description && (
                    <p className="mt-1 text-sm text-[#6F8075]">
                        {description}
                    </p>
                )}
            </div>
        </div>
    );
}

export default function ShipmentDetailsPageContent({
    shipmentId,
}: {
    shipmentId: string;
}) {
    const {
        data: shipment,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useGetAdminShipmentByIdQuery(shipmentId);

    const [
        updateStatus,
        { isLoading: isUpdatingStatus },
    ] = useUpdateAdminShipmentStatusMutation();

    const [
        updateTrackingNumber,
        { isLoading: isUpdatingTracking },
    ] = useUpdateAdminShipmentTrackingNumberMutation();

    const [trackingNumber, setTrackingNumber] = useState('');
    const [selectedStatus, setSelectedStatus] = useState<ShipmentStatus | ''>('');
    const [statusNote, setStatusNote] = useState('');
    const [failureReason, setFailureReason] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [actionError, setActionError] = useState('');

const [previousShipmentKey, setPreviousShipmentKey] = useState('');

const shipmentKey = shipment
    ? `${shipment._id}:${shipment.updatedAt ?? ''}`
    : '';

if (shipment && shipmentKey !== previousShipmentKey) {
    setPreviousShipmentKey(shipmentKey);
    setTrackingNumber(shipment.trackingNumber ?? '');
    setSelectedStatus(
        ALLOWED_STATUS_TRANSITIONS[shipment.status]?.[0] ?? '',
    );
    setStatusNote('');
    setFailureReason('');
}
    if (isLoading) {
        return (
            <div className="space-y-5 p-4 md:p-6">
                <div className="h-8 w-56 animate-pulse rounded-lg bg-gray-200" />
                <div className="h-36 animate-pulse rounded-2xl bg-gray-100" />
                <div className="grid gap-5 lg:grid-cols-2">
                    <div className="h-72 animate-pulse rounded-2xl bg-gray-100" />
                    <div className="h-72 animate-pulse rounded-2xl bg-gray-100" />
                </div>
            </div>
        );
    }

    if (isError || !shipment) {
        return (
            <div className="p-4 md:p-6">
                <Link
                    href="/shipping"
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#1F5C45] hover:underline"
                >
                    <ArrowLeft size={16} />
                    Back to shipping
                </Link>

                <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6">
                    <h1 className="font-semibold text-red-800">
                        Unable to load shipment
                    </h1>
                    <p className="mt-2 text-sm text-red-700">
                        {getErrorMessage(error)}
                    </p>

                    <button
                        type="button"
                        onClick={() => void refetch()}
                        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#1F5C45] px-4 py-2 text-sm font-semibold text-white hover:bg-[#164536]"
                    >
                        <RefreshCw size={15} />
                        Try again
                    </button>
                </div>
            </div>
        );
    }

    const order = isPopulated(shipment.order) ? shipment.order : null;
    const courier = isPopulated(shipment.courierProvider)
        ? shipment.courierProvider
        : null;
    const rate = isPopulated(shipment.shippingRate)
        ? shipment.shippingRate
        : null;

    const ambiguousBooking =
        shipment.failureReason?.startsWith(
            'AMBIGUOUS_BOOKING_FAILURE: ',
        ) ?? false;

    const allowedStatuses =
        ALLOWED_STATUS_TRANSITIONS[shipment.status] ?? [];

    const isTerminal = TERMINAL_STATUSES.includes(shipment.status);

    async function handleTrackingSubmit(
        event: React.FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();
        setSuccessMessage('');
        setActionError('');

        if (ambiguousBooking) {
            setActionError(
                'Courier booking must be reconciled before editing this shipment.',
            );
            return;
        }

        if (!trackingNumber.trim()) {
            setActionError('Please enter a tracking number.');
            return;
        }

        try {
            await updateTrackingNumber({
                id: shipmentId,
                body: { trackingNumber: trackingNumber.trim() },
            }).unwrap();

            setSuccessMessage('Tracking number updated successfully.');
        } catch (caughtError) {
            setActionError(getErrorMessage(caughtError));
        }
    }

    async function handleStatusSubmit(
        event: React.FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();
        setSuccessMessage('');
        setActionError('');

        if (ambiguousBooking) {
            setActionError(
                'Courier booking must be reconciled before changing shipment status.',
            );
            return;
        }

        if (
            !selectedStatus ||
            !allowedStatuses.includes(selectedStatus)
        ) {
            setActionError('Please select a valid next status.');
            return;
        }

        if (selectedStatus === 'failed' && !failureReason.trim()) {
            setActionError(
                'Please provide a failure reason when marking a shipment as failed.',
            );
            return;
        }

        try {
            await updateStatus({
                id: shipmentId,
                body: {
                    status: selectedStatus,
                    ...(statusNote.trim()
                        ? { note: statusNote.trim() }
                        : {}),
                    ...(selectedStatus === 'failed'
                        ? { failureReason: failureReason.trim() }
                        : {}),
                },
            }).unwrap();

            setSuccessMessage(
                `Shipment status updated to ${STATUS_LABELS[selectedStatus]}.`,
            );
            setStatusNote('');
            setFailureReason('');
        } catch (caughtError) {
            setActionError(getErrorMessage(caughtError));
        }
    }

    return (
        <div className="mx-auto w-full max-w-7xl space-y-6 p-4 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <Link
                        href="/shipping"
                        className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-[#1F5C45] hover:underline"
                    >
                        <ArrowLeft size={16} />
                        Back to shipping
                    </Link>

                    <div className="flex flex-wrap items-center gap-3">
                        <h1 className="text-2xl font-bold text-[#263A31]">
                            Shipment details
                        </h1>

                        <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${STATUS_STYLES[shipment.status]}`}
                        >
                            {STATUS_LABELS[shipment.status]}
                        </span>
                    </div>

                    <p className="mt-2 break-all text-sm text-[#6F8075]">
                        Shipment ID: {shipment._id}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => void refetch()}
                    disabled={isFetching}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#DDE5DF] bg-white px-4 py-2.5 text-sm font-semibold text-[#1F5C45] hover:bg-[#E8F1EC] disabled:opacity-50"
                >
                    <RefreshCw
                        size={16}
                        className={isFetching ? 'animate-spin' : ''}
                    />
                    Refresh
                </button>
            </div>

            {successMessage && (
                <div
                    role="status"
                    className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
                >
                    <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                    {successMessage}
                </div>
            )}

            {actionError && (
                <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                    {actionError}
                </div>
            )}

            {ambiguousBooking && (
                <div
                    role="alert"
                    className="rounded-xl border border-amber-200 bg-amber-50 p-4"
                >
                    <h2 className="font-semibold text-amber-900">
                        Courier booking needs reconciliation
                    </h2>
                    <p className="mt-1 text-sm text-amber-800">
                        The booking outcome is ambiguous. Confirm the shipment
                        directly with the courier and use the reconciliation
                        workflow before editing its tracking number or status.
                    </p>
                </div>
            )}

            <div className="grid gap-5 lg:grid-cols-3">
                <section className={`${cardClassName} lg:col-span-2`}>
                    <SectionTitle
                        icon={<Package size={20} />}
                        title="Shipment overview"
                        description="Core shipment, order, and delivery information."
                    />

                    <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
                        <DetailItem
                            label="Order number"
                            value={order?.orderNumber ?? '—'}
                        />
                        <DetailItem
                            label="Current status"
                            value={STATUS_LABELS[shipment.status]}
                        />
                        <DetailItem
                            label="Tracking number"
                            value={shipment.trackingNumber || 'Not assigned'}
                        />
                        <DetailItem
                            label="Courier"
                            value={courier?.name ?? '—'}
                        />
                        <DetailItem
                            label="Courier reference"
                            value={shipment.courierReference ?? '—'}
                        />
                        <DetailItem
                            label="Package weight"
                            value={
                                shipment.packageWeight !== undefined
                                    ? `${shipment.packageWeight} g`
                                    : '—'
                            }
                        />
                        <DetailItem
                            label="Package count"
                            value={
                                shipment.packageCount !== undefined
                                    ? String(shipment.packageCount)
                                    : '—'
                            }
                        />
                        <DetailItem
                            label="Created"
                            value={formatDate(shipment.createdAt)}
                        />
                        <DetailItem
                            label="Last updated"
                            value={formatDate(shipment.updatedAt)}
                        />
                        <DetailItem
                            label="Estimated delivery"
                            value={formatDate(shipment.estimatedDeliveryDate)}
                        />
                        <DetailItem
                            label="Picked up at"
                            value={formatDate(shipment.pickupAt)}
                        />
                        <DetailItem
                            label="Delivered at"
                            value={formatDate(shipment.deliveredAt)}
                        />
                        <DetailItem
                            label="Last synced"
                            value={formatDate(shipment.lastSyncedAt)}
                        />
                    </div>

                    {order && (
                        <div className="mt-6 border-t border-[#DDE5DF] pt-4">
                            <Link
                                href={`/orders/${order._id}`}
                                className="inline-flex items-center gap-2 rounded-lg bg-[#E8F1EC] px-4 py-2.5 text-sm font-semibold text-[#1F5C45] hover:bg-[#dcebe2]"
                            >
                                View order details
                                <ArrowLeft
                                    size={15}
                                    className="rotate-180"
                                />
                            </Link>
                        </div>
                    )}

                    {shipment.failureReason && (
                        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
                            <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                                Failure / reconciliation reason
                            </p>
                            <p className="mt-2 break-words text-sm text-amber-900">
                                {shipment.failureReason.replace(
                                    'AMBIGUOUS_BOOKING_FAILURE: ',
                                    '',
                                )}
                            </p>
                        </div>
                    )}
                </section>

                <section className={cardClassName}>
                    <SectionTitle
                        icon={<Truck size={20} />}
                        title="Courier and shipping rate"
                    />

                    <div className="space-y-4">
                        <DetailItem
                            label="Courier provider"
                            value={courier?.name ?? '—'}
                        />
                        <DetailItem
                            label="Provider code"
                            value={courier?.code ?? '—'}
                        />
                        <DetailItem
                            label="Supports tracking"
                            value={
                                courier?.supportsTracking === undefined
                                    ? '—'
                                    : courier.supportsTracking
                                      ? 'Yes'
                                      : 'No'
                            }
                        />
                        <DetailItem
                            label="Supports COD"
                            value={
                                courier?.supportsCOD === undefined
                                    ? '—'
                                    : courier.supportsCOD
                                      ? 'Yes'
                                      : 'No'
                            }
                        />
                        <DetailItem
                            label="Supports webhook"
                            value={
                                courier?.supportsWebhook === undefined
                                    ? '—'
                                    : courier.supportsWebhook
                                      ? 'Yes'
                                      : 'No'
                            }
                        />

                        <div className="border-t border-[#DDE5DF] pt-4">
                            <h3 className="mb-3 text-sm font-semibold text-[#263A31]">
                                Shipping rate
                            </h3>

                            <div className="space-y-4">
                                <DetailItem
                                    label="Shipping zone"
                                    value={rate?.shippingZone ?? '—'}
                                />
                                <DetailItem
                                    label="Base cost"
                                    value={formatMoney(rate?.baseCost)}
                                />
                                <DetailItem
                                    label="Minimum weight"
                                    value={
                                        rate?.minWeight !== undefined
                                            ? `${rate.minWeight} g`
                                            : '—'
                                    }
                                />
                                <DetailItem
                                    label="Maximum weight"
                                    value={
                                        rate?.maxWeight !== undefined
                                            ? `${rate.maxWeight} g`
                                            : '—'
                                    }
                                />
                                <DetailItem
                                    label="Additional weight step"
                                    value={
                                        rate?.additionalWeightStep !== undefined
                                            ? `${rate.additionalWeightStep} g`
                                            : '—'
                                    }
                                />
                                <DetailItem
                                    label="Additional weight cost"
                                    value={formatMoney(rate?.additionalWeightCost)}
                                />
                                <DetailItem
                                    label="COD fee"
                                    value={
                                        rate?.codFeePercent !== undefined
                                            ? `${rate.codFeePercent}%`
                                            : '—'
                                    }
                                />
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <section className={cardClassName}>
                    <SectionTitle
                        icon={<Save size={20} />}
                        title="Update tracking number"
                        description="Save the tracking number provided by the courier."
                    />

                    <form onSubmit={handleTrackingSubmit} className="space-y-4">
                        <div>
                            <label
                                htmlFor="trackingNumber"
                                className="text-sm font-medium text-[#263A31]"
                            >
                                Tracking number
                            </label>
                            <input
                                id="trackingNumber"
                                name="trackingNumber"
                                type="text"
                                maxLength={150}
                                value={trackingNumber}
                                onChange={(event) =>
                                    setTrackingNumber(event.target.value)
                                }
                                placeholder="Enter courier tracking number"
                                className={inputClassName}
                                disabled={
                                    ambiguousBooking ||
                                    isTerminal ||
                                    isUpdatingTracking
                                }
                            />
                        </div>

                        {isTerminal && (
                            <p className="text-xs text-[#6F8075]">
                                Tracking number edits are disabled for terminal
                                shipment statuses.
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={
                                ambiguousBooking ||
                                isTerminal ||
                                isUpdatingTracking ||
                                !trackingNumber.trim() ||
                                trackingNumber.trim() ===
                                    (shipment.trackingNumber ?? '')
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Save size={16} />
                            {isUpdatingTracking ? 'Saving…' : 'Save tracking number'}
                        </button>
                    </form>
                </section>

                <section className={cardClassName}>
                    <SectionTitle
                        icon={<RefreshCw size={20} />}
                        title="Update shipment status"
                        description="Only backend-approved status transitions are available."
                    />

                    {allowedStatuses.length === 0 ? (
                        <div className="rounded-xl bg-gray-50 p-4 text-sm text-[#6F8075]">
                            This shipment is in a terminal status. No further
                            status transitions are available.
                        </div>
                    ) : (
                        <form onSubmit={handleStatusSubmit} className="space-y-4">
                            <div>
                                <label
                                    htmlFor="nextStatus"
                                    className="text-sm font-medium text-[#263A31]"
                                >
                                    New status
                                </label>
                                <select
                                    id="nextStatus"
                                    value={selectedStatus}
                                    onChange={(event) =>
                                        setSelectedStatus(
                                            event.target.value as ShipmentStatus,
                                        )
                                    }
                                    className={inputClassName}
                                    disabled={
                                        ambiguousBooking || isUpdatingStatus
                                    }
                                >
                                    {allowedStatuses.map((status) => (
                                        <option key={status} value={status}>
                                            {STATUS_LABELS[status]}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label
                                    htmlFor="statusNote"
                                    className="text-sm font-medium text-[#263A31]"
                                >
                                    Tracking note (optional)
                                </label>
                                <textarea
                                    id="statusNote"
                                    value={statusNote}
                                    onChange={(event) =>
                                        setStatusNote(event.target.value)
                                    }
                                    maxLength={500}
                                    rows={3}
                                    placeholder="Add a note to the tracking history"
                                    className={inputClassName}
                                    disabled={
                                        ambiguousBooking || isUpdatingStatus
                                    }
                                />
                            </div>

                            {selectedStatus === 'failed' && (
                                <div>
                                    <label
                                        htmlFor="failureReason"
                                        className="text-sm font-medium text-[#263A31]"
                                    >
                                        Failure reason
                                    </label>
                                    <textarea
                                        id="failureReason"
                                        value={failureReason}
                                        onChange={(event) =>
                                            setFailureReason(event.target.value)
                                        }
                                        maxLength={500}
                                        rows={2}
                                        placeholder="Explain why delivery failed"
                                        className={inputClassName}
                                        disabled={
                                            ambiguousBooking || isUpdatingStatus
                                        }
                                    />
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={
                                    ambiguousBooking ||
                                    isUpdatingStatus ||
                                    !selectedStatus ||
                                    !allowedStatuses.includes(selectedStatus)
                                }
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Save size={16} />
                                {isUpdatingStatus
                                    ? 'Updating…'
                                    : 'Update status'}
                            </button>
                        </form>
                    )}
                </section>
            </div>

            <section className={cardClassName}>
                <SectionTitle
                    icon={<CalendarClock size={20} />}
                    title="Tracking history"
                    description="Shipment status events recorded by the system, admin, or courier."
                />

                {!shipment.trackingHistory?.length ? (
                    <div className="rounded-xl bg-gray-50 p-6 text-center">
                        <Clock
                            size={24}
                            className="mx-auto text-[#8A988F]"
                        />
                        <p className="mt-2 text-sm text-[#6F8075]">
                            No tracking history is available yet.
                        </p>
                    </div>
                ) : (
                    <ol className="space-y-0">
                        {[...shipment.trackingHistory]
                            .sort(
                                (a, b) =>
                                    new Date(b.occurredAt).getTime() -
                                    new Date(a.occurredAt).getTime(),
                            )
                            .map((entry, index) => (
                                <li
                                    key={`${entry.occurredAt}-${entry.status}-${index}`}
                                    className="relative flex gap-4 pb-6 last:pb-0"
                                >
                                    <div className="relative flex w-5 shrink-0 justify-center">
                                        {index !==
                                            shipment.trackingHistory!.length -
                                                1 && (
                                            <span className="absolute top-5 h-full w-px bg-[#DDE5DF]" />
                                        )}
                                        <span className="relative mt-1 h-3 w-3 rounded-full border-2 border-[#1F5C45] bg-white" />
                                    </div>

                                    <div className="min-w-0 flex-1 rounded-xl border border-[#DDE5DF] p-4">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${STATUS_STYLES[entry.status]}`}
                                            >
                                                {STATUS_LABELS[entry.status]}
                                            </span>
                                            <span className="text-xs text-[#6F8075]">
                                                {formatDate(entry.occurredAt)}
                                            </span>
                                        </div>

                                        {entry.note && (
                                            <p className="mt-3 whitespace-pre-wrap break-words text-sm text-[#263A31]">
                                                {entry.note}
                                            </p>
                                        )}

                                        <p className="mt-2 text-xs text-[#8A988F]">
                                            Source: {entry.source}
                                        </p>
                                    </div>
                                </li>
                            ))}
                    </ol>
                )}
            </section>
        </div>
    );
}
