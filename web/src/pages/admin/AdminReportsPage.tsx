import { useState } from "react";

import { Link } from "react-router-dom";

import {

  Wallet,
  ShoppingBag,
  Package,
  Users,
  Download,
  RefreshCw,
  TrendingUp,
  CircleCheck,
  TriangleAlert,
  GraduationCap,
  Loader2,

} from "lucide-react";

import { useReports } from "@/hooks/useReports";

import {

  downloadReportCsv,
  formatReportCurrency,
  getPhilippineDate,
  getReportDateRange,

} from "@/services/report.service";

import type {

  ReportFilters,

} from "@/types/report.types";

import ReportStatCard from
  "@/components/admin/reports/ReportStatCard";

import SalesChart from
  "@/components/admin/reports/ReportSalesChart";

import BestSellingProducts from
  "@/components/admin/reports/BestSellingProducts";

function StatusBreakdown({

  title,
  values,

}: {

  title: string;

  values: Record<string, number>;

}) {

  const total = Object.values(values).reduce(

    (sum, value) => sum + value,

    0
  );

  return (

    <section className="rounded-xl border bg-background p-5">

      <h2 className="font-semibold">

        {title}

      </h2>

      <div className="mt-5 space-y-4">

        {Object.entries(values).map(
          ([status, count]) => (

            <div key={status}>

              <div className="mb-2 flex items-center justify-between gap-2 text-sm">

                <span className="capitalize text-muted-foreground">

                  {status.toLowerCase().replaceAll("_", " ")}

                </span>

                <span className="font-medium">

                  {count}

                </span>

              </div>

              <div className="h-1.5 overflow-hidden rounded-full bg-secondary">

                <div

                  className="h-full rounded-full bg-foreground"

                  style={{

                    width:
                      `${total ? count / total * 100 : 0}%`,

                  }}

                />

              </div>

            </div>
          )
        )}

      </div>

    </section>
  );
}

export default function AdminReportsPage() {

  const [filters, setFilters] =
    useState<ReportFilters>(
      () => getReportDateRange(30)
    );

  const [draft, setDraft] =
    useState<ReportFilters>(filters);

  const [filterError, setFilterError] =
    useState("");

  const {

    report,
    loading,
    refreshing,
    error,
    refresh,

  } = useReports(filters);

  function selectPeriod(days: number) {

    const range =
      getReportDateRange(days);

    setDraft(range);

    setFilters(range);

    setFilterError("");
  }

  function applyFilters() {

    if (!draft.startDate || !draft.endDate) {

      setFilterError(
        "Select both reporting dates."
      );

      return;
    }

    if (draft.startDate > draft.endDate) {

      setFilterError(
        "Start date must not be after end date."
      );

      return;
    }

    if (draft.endDate > getPhilippineDate()) {

      setFilterError(
        "End date cannot be in the future."
      );

      return;
    }

    const days = (

      new Date(draft.endDate).getTime() -

      new Date(draft.startDate).getTime()

    ) / 86_400_000;

    if (days > 365) {

      setFilterError(
        "Report range cannot exceed 366 days."
      );

      return;
    }

    setFilterError("");

    setFilters({ ...draft });
  }

  const summary = report?.summary;

  return (

    <div className="space-y-6">

      {/* Page heading */}

      <div className="flex flex-wrap items-start justify-between gap-4">

        <div>

          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">

            Administration

          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight">

            Reports & analytics.

          </h1>

          <p className="mt-2 text-sm text-muted-foreground">

            Monitor sales, inventory and customer activity.

          </p>

        </div>

        <div className="flex flex-wrap gap-2">

          <button

            type="button"

            disabled={refreshing}

            onClick={() => void refresh()}

            className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-medium disabled:opacity-50"

          >

            <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} />

            Refresh

          </button>

          <button

            type="button"

            disabled={!report || loading}

            onClick={() => {

              if (report) {

                downloadReportCsv(report);
              }
            }}

            className="inline-flex h-10 items-center gap-2 rounded-lg bg-foreground px-4 text-sm font-medium text-background disabled:opacity-50"

          >

            <Download className="size-4" />

            Export CSV

          </button>

        </div>

      </div>

      {/* Date filters */}

      <section className="space-y-4 rounded-xl border bg-background p-5">

        <div className="flex flex-wrap gap-2">

          {[7, 30, 90, 365].map(days => (

            <button

              key={days}

              type="button"

              onClick={() => selectPeriod(days)}

              className="rounded-lg border px-3 py-2 text-xs font-medium hover:bg-secondary"

            >

              Last {days} days

            </button>

          ))}

        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto]">

          <label className="space-y-2">

            <span className="block text-xs font-medium">

              Start date

            </span>

            <input

              type="date"

              value={draft.startDate}

              max={getPhilippineDate()}

              onChange={event =>

                setDraft(previous => ({

                  ...previous,

                  startDate: event.target.value,
                }))
              }

              className="h-11 w-full rounded-lg border bg-background px-3 text-sm"

            />

          </label>

          <label className="space-y-2">

            <span className="block text-xs font-medium">

              End date

            </span>

            <input

              type="date"

              value={draft.endDate}

              min={draft.startDate}

              max={getPhilippineDate()}

              onChange={event =>

                setDraft(previous => ({

                  ...previous,

                  endDate: event.target.value,
                }))
              }

              className="h-11 w-full rounded-lg border bg-background px-3 text-sm"

            />

          </label>

          <button

            type="button"

            onClick={applyFilters}

            className="h-11 self-end rounded-lg bg-foreground px-5 text-sm font-medium text-background"

          >

            Apply filters

          </button>

        </div>

        {filterError && (

          <p role="alert" className="text-sm text-red-600">

            {filterError}

          </p>

        )}

      </section>

      {/* Loading state */}

      {loading && (

        <div className="flex min-h-48 items-center justify-center gap-3 rounded-xl border">

          <Loader2 className="size-5 animate-spin" />

          <span className="text-sm text-muted-foreground">

            Generating report...

          </span>

        </div>

      )}

      {/* Error state */}

      {error && (

        <div className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-5">

          <p className="text-sm font-medium text-red-700">

            Unable to generate report.

          </p>

          <p className="text-sm text-red-600">

            {error.message}

          </p>

          <button

            type="button"

            onClick={() => void refresh()}

            className="rounded-lg border bg-white px-4 py-2 text-sm"

          >

            Try again

          </button>

        </div>

      )}

      {report && summary && (

        <>

          <p className="text-xs text-muted-foreground">

            Reporting period: {report.startDate}

            {" — "}

            {report.endDate}

            {" · "}

            Generated {new Date(report.generatedAt).toLocaleString(
              "en-PH",
              { timeZone: "Asia/Manila" }
            )}

          </p>

          {/* Sales metrics */}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <ReportStatCard

              title="Total revenue"

              value={formatReportCurrency(
                summary.totalRevenueCentavos
              )}

              description="Paid and completed orders"

              icon={Wallet}

            />

            <ReportStatCard

              title="Orders placed"

              value={summary.totalOrders}

              description="Created during selected period"

              icon={ShoppingBag}

            />

            <ReportStatCard

              title="Completed orders"

              value={summary.completedOrders}

              description="Completed during selected period"

              icon={CircleCheck}

            />

            <ReportStatCard

              title="Average order value"

              value={formatReportCurrency(
                summary.averageOrderValueCentavos
              )}

              description="Per paid and completed order"

              icon={TrendingUp}

            />

          </div>

          {/* Sales charts */}

          <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">

            <div className="min-w-0">

              <SalesChart sales={report.sales} />

            </div>

            <BestSellingProducts

              products={report.bestSellingProducts}

            />

          </div>

          {/* Status breakdowns */}

          <div className="grid gap-4 lg:grid-cols-3">

            <StatusBreakdown

              title="Order statuses"

              values={report.orderStatuses}

            />

            <StatusBreakdown

              title="Payment statuses"

              values={report.paymentStatuses}

            />

            <StatusBreakdown

              title="Verification requests"

              values={report.verificationStatuses}

            />

          </div>

          {/* Inventory metrics */}

          <div>

            <h2 className="mb-1 text-xl font-semibold">

              Inventory overview

            </h2>

            <p className="mb-4 text-xs text-muted-foreground">

              Current inventory, independent of selected dates.

            </p>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

              <ReportStatCard

                title="Total products"

                value={summary.totalProducts}

                description={`${summary.activeProducts} active · ${summary.inactiveProducts} inactive`}

                icon={Package}

              />

              <ReportStatCard

                title="Units in stock"

                value={summary.totalStock}

                icon={Package}

              />

              <ReportStatCard

                title="Low stock"

                value={summary.lowStockProducts}

                icon={TriangleAlert}

                tone="warning"

              />

              <ReportStatCard

                title="Out of stock"

                value={summary.outOfStockProducts}

                icon={TriangleAlert}

                tone="danger"

              />

            </div>

          </div>

          {/* Inventory alerts */}

          <section className="rounded-xl border bg-background">

            <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">

              <h2 className="font-semibold">

                Inventory alerts

              </h2>

              <Link

                to="/admin/inventory"

                className="text-sm font-medium underline underline-offset-4"

              >

                Manage inventory

              </Link>

            </div>

            {report.inventoryAlerts.length === 0 ? (

              <p className="p-8 text-center text-sm text-muted-foreground">

                No active products require restocking.

              </p>

            ) : (

              <div className="overflow-x-auto">

                <table className="w-full min-w-[600px] text-left text-sm">

                  <thead className="bg-secondary/40 text-xs text-muted-foreground">

                    <tr>

                      <th className="p-4 font-medium">Product</th>

                      <th className="p-4 font-medium">Category</th>

                      <th className="p-4 font-medium">Stock</th>

                      <th className="p-4 font-medium">Threshold</th>

                      <th className="p-4 font-medium">Status</th>

                    </tr>

                  </thead>

                  <tbody className="divide-y">

                    {report.inventoryAlerts.map(product => (

                      <tr key={product.productId}>

                        <td className="p-4 font-medium">

                          {product.productName}

                        </td>

                        <td className="p-4 capitalize">

                          {product.category}

                        </td>

                        <td className="p-4">

                          {product.stock}

                        </td>

                        <td className="p-4">

                          {product.lowStockThreshold}

                        </td>

                        <td className="p-4">

                          <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${

                            product.status === "OUT_OF_STOCK"

                              ? "bg-red-50 text-red-700"

                              : "bg-amber-50 text-amber-700"

                          }`}>

                            {product.status === "OUT_OF_STOCK"

                              ? "Out of stock"

                              : "Low stock"}

                          </span>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </section>

          {/* Customer metrics */}

          <div>

            <h2 className="mb-4 text-xl font-semibold">

              Customer overview

            </h2>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

              <ReportStatCard

                title="Total customers"

                value={summary.totalCustomers}

                description="All registered profiles"

                icon={Users}

              />

              <ReportStatCard

                title="New customers"

                value={summary.newCustomers}

                description="Registered during selected period"

                icon={Users}

              />

              <ReportStatCard

                title="Verified students"

                value={summary.verifiedStudents}

                icon={GraduationCap}

              />

              <ReportStatCard

                title="Pending verifications"

                value={summary.pendingVerifications}

                icon={GraduationCap}

                tone="warning"

              />

            </div>

          </div>

          {/* Customer registrations */}

          <section className="rounded-xl border bg-background p-5">

            <h2 className="font-semibold">

              Customer registrations

            </h2>

            <div className="mt-5 max-h-80 overflow-auto">

              <table className="w-full text-left text-sm">

                <thead className="sticky top-0 bg-background">

                  <tr className="border-b text-muted-foreground">

                    <th className="p-3 font-medium">Date</th>

                    <th className="p-3 text-right font-medium">

                      Registrations

                    </th>

                  </tr>

                </thead>

                <tbody className="divide-y">

                  {[...report.customerRegistrations]
                    .reverse()
                    .map(point => (

                      <tr key={point.date}>

                        <td className="p-3">

                          {point.date}

                        </td>

                        <td className="p-3 text-right font-medium">

                          {point.registrations}

                        </td>

                      </tr>

                    ))}

                </tbody>

              </table>

            </div>

          </section>

        </>

      )}

    </div>
  );
}