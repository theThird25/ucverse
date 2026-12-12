import { apiRequest } from "@/services/api.service";

import type {
    AdminCustomer,
} from "@/types/admin-customer.types";

export const adminCustomerService = {

  getCustomers(signal?: AbortSignal) {

    return apiRequest<AdminCustomer[]>(
      "/admin/customers?limit=100",
      {
        method: "GET",
        signal,
      }
    );

  },

  getCustomer(
    uid: string,
    signal?: AbortSignal
  ) {

    return apiRequest<AdminCustomer>(
      `/admin/customers/${encodeURIComponent(uid)}`,
      {
        method: "GET",
        signal,
      }
    );

  },

};

export function getCustomerName(
  customer: AdminCustomer
): string {

  return customer.name?.trim() ||

    [
      customer.firstName,
      customer.middleName,
      customer.lastName,
    ]
      .filter(Boolean)
      .join(" ") ||

    customer.username ||

    "Unnamed customer";

}

export function formatCustomerDate(
  value: string | null
): string {

  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {

    return "Not available";

  }

  return date.toLocaleDateString(
    "en-PH",
    {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "Asia/Manila",
    }
  );

}

export function formatCustomerCurrency(
  centavos: number
): string {

  return new Intl.NumberFormat(
    "en-PH",
    {
      style: "currency",
      currency: "PHP",
    }
  ).format(centavos / 100);

}