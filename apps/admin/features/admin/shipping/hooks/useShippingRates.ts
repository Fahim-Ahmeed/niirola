
import { useGetShippingRatesQuery } from '../api/shippingRateApi';
import type { ShippingRateFilters } from '../types/shippingRate.types';

export function useShippingRates(filters: ShippingRateFilters) {
  const query = useGetShippingRatesQuery(filters);

  return {
    ...query,
    rates: query.data?.data ?? [],
  };
}
