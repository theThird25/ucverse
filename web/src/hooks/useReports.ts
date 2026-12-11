import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/hooks/useAuth";

import { reportService } from "@/services/report.service";

import type {
  ReportFilters,
  ReportResponse,
} from "@/types/report.types";

export function useReports(
  filters: ReportFilters
) {

  const {

    user,

    loading: authLoading,

  } = useAuth();

  const enabled =

    !authLoading &&

    user?.role === "ADMIN" &&

    Boolean(filters.startDate) &&

    Boolean(filters.endDate);

  const query = useQuery<ReportResponse, Error>({

    queryKey: [

      "admin-reports",

      user?.uid,

      filters.startDate,

      filters.endDate,
    ],

    queryFn: () =>

      reportService.getReport(filters),

    enabled,

    staleTime: 60_000,

    gcTime: 5 * 60_000,

    retry: false,

    refetchOnWindowFocus: false,
  });

  return {

    report:

      enabled

        ? query.data ?? null

        : null,

    loading:

      authLoading ||

      (enabled && query.isLoading),

    refreshing: query.isFetching,

    error: query.error,

    refresh: async () => {

      if (enabled) {

        await query.refetch();
      }
    },
  };
}