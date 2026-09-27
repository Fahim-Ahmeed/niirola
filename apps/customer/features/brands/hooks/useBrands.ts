import { useGetBrandsQuery } from "@/store/api/brandApi";

export function useBrands() {
  const query = useGetBrandsQuery();

  return {
    brands: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}