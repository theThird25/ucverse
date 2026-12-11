import { useState } from "react";

import { Link } from "react-router-dom";

import {

  Wallet,
  ShoppingBag,
  Package,
  Users,
  ArrowUpRight,
  TriangleAlert,
  GraduationCap,
  RefreshCw,
  Loader2,

} from "lucide-react";

import { useReports } from "@/hooks/useReports";

import {

  formatReportCurrency,
  getReportDateRange,

} from "@/services/report.service";

import ReportStatCard from
  "@/components/admin/reports/ReportStatCard";

import SalesChart from
  "@/components/admin/reports/ReportSalesChart";

import BestSellingProducts from
  "@/components/admin/reports/BestSellingProducts";

export default function AdminDashboard() {

  const [days, setDays] =
    useState(30);

  const [filters, setFilters] =
    useState(() => getReportDateRange(30));

  const {

    report,
    loading,
    refreshing,
    error,
    refresh,

  } = useReports(filters);

  function changePeriod(value: number) {

    setDays(value);

    setFilters(
      getReportDateRange(value)
    );
  }

  const summary = report?.summary;

  return (

    <div className="space-y-6">

      {/* Dashboard heading */}

      <div className="flex flex-wrap items-start justify-between gap-4">

        <div>

          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">

            Administration

          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight">

            Overview.

          </h1>

          <p className="mt-2 text-sm text-muted-foreground">

            Monitor your UCverse store performance.

          </p>

        </div>

        <div className="flex items-center gap-2">

          <select

            aria-label="Dashboard reporting period"

            value={days}

            onChange={event =>

              changePeriod(
                Number(event.target.value)
              )
            }

            className="h-10 rounded-lg border bg-background px-3 text-sm"

          >

            <option value={7}>Last 7 days</option>

            <option value={30}>Last 30 days</option>

            <option value={90}>Last 90 days</option>

            <option value={365}>Last 365 days</option>

          </select>

          <button

            type="button"

            aria-label="Refresh dashboard"

            disabled={refreshing}

            onClick={() => void refresh()}

            className="flex size-10 items-center justify-center rounded-lg border disabled:opacity-50"

          >

            <RefreshCw

              className={`size-4 ${refreshing ? "animate-spin" : ""}`}

            />

          </button>

        </div>

      </div>

      {loading && (

        <div className="flex min-h-48 items-center justify-center gap-3 rounded-xl border">

          <Loader2 className="size-5 animate-spin" />

          <p className="text-sm text-muted-foreground">

            Loading dashboard statistics...

          </p>

        </div>

      )}

      {error && (

        <div className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-5">

          <p className="text-sm font-medium text-red-700">

            Unable to load dashboard.

          </p>

          <p className="text-sm text-red-600">

            {error.message}

          </p>

          <button

            type="button"

            onClick={() => void refresh()}

            className="rounded-lg border bg-white px-4 py-2 text-sm"

          >

            Retry

          </button>

        </div>

      )}

      {report && summary && (

        <>

          {/* Main statistics */}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <ReportStatCard

              title="Total revenue"

              value={formatReportCurrency(
                summary.totalRevenueCentavos
              )}

              description={`Paid and completed · Last ${days} days`}

              icon={Wallet}

            />

            <ReportStatCard

              title="Orders placed"

              value={summary.totalOrders}

              description={`${summary.completedOrders} completed in this period`}

              icon={ShoppingBag}

            />

            <ReportStatCard

              title="Total products"

              value={summary.totalProducts}

              description={`${summary.activeProducts} active products`}

              icon={Package}

            />

            <ReportStatCard

              title="Total customers"

              value={summary.totalCustomers}

              description={`${summary.newCustomers} new registrations`}

              icon={Users}

            />

          </div>

          {/* Sales overview */}

          <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">

            <div className="min-w-0">

              <SalesChart

                sales={report.sales}

              />

            </div>

            <BestSellingProducts

              products={report.bestSellingProducts}

            />

          </div>

          {/* Action cards */}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

            <Link

              to="/admin/orders"

              className="rounded-xl border bg-background p-5 transition-colors hover:bg-secondary/30"

            >

              <div className="flex items-center justify-between">

                <ShoppingBag className="size-5" />

                <ArrowUpRight className="size-4 text-muted-foreground" />

              </div>

              <p className="mt-5 text-3xl font-semibold">

                {summary.pendingOrders}

              </p>

              <h2 className="mt-2 text-sm font-medium">

                Pending orders

              </h2>

              <p className="mt-1 text-xs text-muted-foreground">

                Pending orders placed in selected period

              </p>

            </Link>

            <Link

              to="/admin/inventory"

              className="rounded-xl border bg-background p-5 transition-colors hover:bg-secondary/30"

            >

              <div className="flex items-center justify-between">

                <TriangleAlert className="size-5 text-amber-600" />

                <ArrowUpRight className="size-4 text-muted-foreground" />

              </div>

              <p className="mt-5 text-3xl font-semibold">

                {summary.lowStockProducts + summary.outOfStockProducts}

              </p>

              <h2 className="mt-2 text-sm font-medium">

                Inventory alerts

              </h2>

              <p className="mt-1 text-xs text-muted-foreground">

                Active products requiring restocking

              </p>

            </Link>

            <Link

              to="/admin/verification"

              className="rounded-xl border bg-background p-5 transition-colors hover:bg-secondary/30"

            >

              <div className="flex items-center justify-between">

                <GraduationCap className="size-5" />

                <ArrowUpRight className="size-4 text-muted-foreground" />

              </div>

              <p className="mt-5 text-3xl font-semibold">

                {summary.pendingVerifications}

              </p>

              <h2 className="mt-2 text-sm font-medium">

                Pending verifications

              </h2>

              <p className="mt-1 text-xs text-muted-foreground">

                Student applications awaiting review

              </p>

            </Link>

          </div>

          {/* Inventory alerts preview */}

          <section className="rounded-xl border bg-background">

            <div className="flex items-center justify-between gap-3 border-b p-5">

              <h2 className="font-semibold">

                Inventory alerts

              </h2>

              <Link

                to="/admin/inventory"

                className="text-xs font-medium underline underline-offset-4"

              >

                View inventory

              </Link>

            </div>

            {report.inventoryAlerts.length === 0 ? (

              <p className="p-8 text-center text-sm text-muted-foreground">

                No active inventory alerts.

              </p>

            ) : (

              <div className="divide-y">

                {report.inventoryAlerts.slice(0, 5).map(product => (

                  <div

                    key={product.productId}

                    className="flex items-center justify-between gap-4 p-5"

                  >

                    <div className="min-w-0">

                      <p className="truncate text-sm font-medium">

                        {product.productName}

                      </p>

                      <p className="mt-1 text-xs capitalize text-muted-foreground">

                        {product.category}

                      </p>

                    </div>

                    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${

                      product.stock === 0

                        ? "bg-red-50 text-red-700"

                        : "bg-amber-50 text-amber-700"

                    }`}>

                      {product.stock === 0

                        ? "Out of stock"

                        : `${product.stock} remaining`}

                    </span>

                  </div>

                ))}

              </div>

            )}

          </section>

          <div className="flex flex-wrap items-center justify-between gap-3">

            <p className="text-xs text-muted-foreground">

              Last generated:{" "}

              {new Date(report.generatedAt).toLocaleString(

                "en-PH",

                { timeZone: "Asia/Manila" }
              )}

            </p>

            <Link

              to="/admin/reports"

              className="inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium"

            >

              View full reports

              <ArrowUpRight className="size-4" />

            </Link>

          </div>

        </>

      )}

    </div>
  );
}