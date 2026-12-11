import { apiRequest } from "@/services/api.service";

import type {
  ReportFilters,
  ReportResponse,
} from "@/types/report.types";

export const reportService = {

  async getReport(

    filters?: ReportFilters

  ): Promise<ReportResponse> {

    const params = new URLSearchParams();

    if (filters?.startDate) {

      params.set(
        "startDate",
        filters.startDate
      );
    }

    if (filters?.endDate) {

      params.set(
        "endDate",
        filters.endDate
      );
    }

    const query = params.toString();

    return apiRequest<ReportResponse>(

      `/admin/reports${query ? `?${query}` : ""}`
    );
  },
};

export function formatReportCurrency(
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

export function getPhilippineDate(
  date = new Date()
): string {

  const parts = new Intl.DateTimeFormat(

    "en-PH",

    {
      timeZone: "Asia/Manila",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }

  ).formatToParts(date);

  const year =
    parts.find(part => part.type === "year")?.value;

  const month =
    parts.find(part => part.type === "month")?.value;

  const day =
    parts.find(part => part.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

export function getReportDateRange(
  days: number
): ReportFilters {

  const endDate =
    getPhilippineDate();

  const start = new Date(
    `${endDate}T12:00:00Z`
  );

  start.setUTCDate(

    start.getUTCDate() -

    Math.max(0, days - 1)
  );

  return {

    startDate:
      start.toISOString().slice(0, 10),

    endDate,
  };
}

function csvCell(
  value: string | number
): string {

  let text = String(value);

  // Prevent spreadsheet formula injection.

  if (

    typeof value === "string" &&

    /^[\s]*[=+\-@]/.test(text)

  ) {

    text = `'${text}`;
  }

  return `"${text.replaceAll('"', '""')}"`;
}

export function downloadReportCsv(
  report: ReportResponse
): void {

  const rows: (string | number)[][] = [

    ["UCverse Sales and Analytics Report"],

    ["Start date", report.startDate],

    ["End date", report.endDate],

    ["Generated at", report.generatedAt],

    [],

    ["Summary", "Value"],

    [
      "Total revenue (PHP)",
      report.summary.totalRevenueCentavos / 100,
    ],

    [
      "Merchandise revenue (PHP)",
      report.summary.merchandiseRevenueCentavos / 100,
    ],

    [
      "Delivery revenue (PHP)",
      report.summary.deliveryRevenueCentavos / 100,
    ],

    [
      "Average order value (PHP)",
      report.summary.averageOrderValueCentavos / 100,
    ],

    ["Orders placed", report.summary.totalOrders],

    ["Orders completed", report.summary.completedOrders],

    ["Cancelled orders", report.summary.cancelledOrders],

    ["Units sold", report.summary.productsSold],

    ["Total products", report.summary.totalProducts],

    ["Active products", report.summary.activeProducts],

    ["Inactive products", report.summary.inactiveProducts],

    ["Low stock", report.summary.lowStockProducts],

    ["Out of stock", report.summary.outOfStockProducts],

    ["Total customers", report.summary.totalCustomers],

    ["New customers", report.summary.newCustomers],

    ["Verified students", report.summary.verifiedStudents],

    ["Pending verifications", report.summary.pendingVerifications],

    [],

    ["Daily sales"],

    ["Date", "Revenue (PHP)", "Orders", "Units sold"],

    ...report.sales.map(point => [

      point.date,

      point.revenueCentavos / 100,

      point.orders,

      point.unitsSold,
    ]),

    [],

    ["Best-selling products"],

    ["Product ID", "Product", "Units sold", "Revenue (PHP)"],

    ...report.bestSellingProducts.map(product => [

      product.productId,

      product.productName,

      product.unitsSold,

      product.revenueCentavos / 100,
    ]),

    [],

    ["Inventory alerts"],

    ["Product", "Stock", "Threshold", "Status"],

    ...report.inventoryAlerts.map(product => [

      product.productName,

      product.stock,

      product.lowStockThreshold,

      product.status,
    ]),

    [],

    ["Customer registrations"],

    ["Date", "Registrations"],

    ...report.customerRegistrations.map(point => [

      point.date,

      point.registrations,
    ]),

    [],

    ["Order statuses", "Count"],

    ...Object.entries(report.orderStatuses),

    [],

    ["Payment statuses", "Count"],

    ...Object.entries(report.paymentStatuses),

    [],

    ["Verification statuses", "Count"],

    ...Object.entries(report.verificationStatuses),
  ];

  const csv = rows

    .map(row => row.map(csvCell).join(","))

    .join("\r\n");

  const blob = new Blob(

    ["\uFEFF", csv],

    {
      type: "text/csv;charset=utf-8;",
    }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download =
    `ucverse-report-${report.startDate}-${report.endDate}.csv`;

  document.body.appendChild(link);

  link.click();

  link.remove();

  window.setTimeout(
    () => URL.revokeObjectURL(url),
    1000
  );
}