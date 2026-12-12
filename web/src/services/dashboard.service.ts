import { apiRequest } from "@/services/api.service";

import type {
    DashboardResponse,
} from "@/types/dashboard.types";

export const dashboardService = {

  getDashboard(signal?: AbortSignal) {

    return apiRequest<DashboardResponse>(

      "/admin/dashboard",

      {
        method: "GET",
        signal,
      }

    );

  },

};

export function formatDashboardCurrency(
  centavos: number
): string {

  return new Intl.NumberFormat(

    "en-PH",

    {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 2,
    }

  ).format(centavos / 100);

}

export function formatDashboardDate(
  value: string
): string {

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {

    return value || "Unavailable";

  }

  return date.toLocaleString(

    "en-PH",

    {
      timeZone: "Asia/Manila",
    }

  );

}