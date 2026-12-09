
import { useState } from "react";

import {
  monthlySales,
} from "@/data/admin";

import {
  formatPrice,
} from "@/data/product";

type SalesPeriod =
  | "3_MONTHS"
  | "6_MONTHS"
  | "12_MONTHS";

export default function SalesChart() {
  const [period, setPeriod] =
    useState<SalesPeriod>("12_MONTHS");

  const [activeMonth, setActiveMonth] =
    useState<string | null>(null);

  const monthCount =
    period === "3_MONTHS"
      ? 3
      : period === "6_MONTHS"
        ? 6
        : 12;

  const visibleSales =
    monthlySales.slice(-monthCount);

  const total = visibleSales.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const highestAmount = Math.max(
    ...visibleSales.map((item) => item.amount),
    1
  );

  const maxAmount = Math.max(
    10000,
    Math.ceil(highestAmount / 10000) * 10000
  );

  const axisValues = Array.from(
    { length: 5 },
    (_, index) =>
      maxAmount - (maxAmount / 4) * index
  );

  return (
    <section className="min-w-0 rounded-xl border bg-background p-5 sm:p-6">

      {/* Chart header */}
      <div className="flex flex-wrap items-start justify-between gap-4">

        <div>

          <h2 className="text-lg font-bold tracking-tight">
            Sales overview
          </h2>

          <p className="mt-2 text-xs text-muted-foreground">
            Illustrative monthly completed sales
          </p>

        </div>

        <select
          aria-label="Sales reporting period"
          value={period}
          onChange={(event) => {
            setPeriod(
              event.target.value as SalesPeriod
            );
            setActiveMonth(null);
          }}
          className="h-10 rounded-lg border bg-background px-3 text-xs font-medium"
        >
          <option value="3_MONTHS">
            Last 3 months
          </option>

          <option value="6_MONTHS">
            Last 6 months
          </option>

          <option value="12_MONTHS">
            Last 12 months
          </option>
        </select>

      </div>

      {/* Period total */}
      <div className="mt-6">

        <p className="text-xs text-muted-foreground">
          Sample period revenue
        </p>

        <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums">
          {formatPrice(total)}
        </p>

      </div>

      {/* Chart */}
      <div className="mt-8 overflow-x-auto pb-3">

        <div
          className="flex gap-3"
          style={{
            minWidth:
              monthCount === 12 ? 480 : 240,
          }}
        >

          {/* Y axis */}
          <div className="relative h-60 w-12 shrink-0">

            {axisValues.map((amount, index) => (
              <span
                key={index}
                className="absolute right-0 -translate-y-1/2 text-[10px] text-muted-foreground"
                style={{
                  top: `${index * 25}%`,
                }}
              >
                {amount === 0
                  ? "₱0"
                  : `₱${Number(
                      (amount / 1000).toFixed(1)
                    )}k`}
              </span>
            ))}

          </div>

          {/* Bars and grid lines */}
          <div className="relative flex-1">

            <div className="pointer-events-none absolute inset-x-0 top-0 h-60">

              {axisValues.map((_, index) => (
                <div
                  key={index}
                  className="absolute w-full border-t border-dashed border-border"
                  style={{
                    top: `${index * 25}%`,
                  }}
                />
              ))}

            </div>

            <div
              className="relative grid gap-2"
              style={{
                gridTemplateColumns:
                  `repeat(${monthCount}, minmax(0, 1fr))`,
              }}
            >

              {visibleSales.map((item) => (
                <div
                  key={item.month}
                  className="min-w-0"
                >

                  <div className="relative flex h-60 items-end justify-center">

                    {activeMonth === item.month && (
                      <div className="pointer-events-none absolute bottom-full z-10 mb-2 whitespace-nowrap rounded-lg bg-foreground px-3 py-2 text-[10px] font-medium text-background shadow-lg">

                        {item.month}:{" "}
                        {formatPrice(item.amount)}

                      </div>
                    )}

                    <button
                      type="button"
                      aria-label={`${item.month}: ${formatPrice(item.amount)}`}
                      aria-pressed={
                        activeMonth === item.month
                      }
                      onMouseEnter={() =>
                        setActiveMonth(item.month)
                      }
                      onMouseLeave={() =>
                        setActiveMonth(null)
                      }
                      onFocus={() =>
                        setActiveMonth(item.month)
                      }
                      onBlur={() =>
                        setActiveMonth(null)
                      }
                      onClick={() =>
                        setActiveMonth(item.month)
                      }
                      className={`w-full max-w-9 rounded-t-md transition-colors ${
                        activeMonth === item.month
                          ? "bg-neutral-500"
                          : "bg-neutral-900"
                      }`}
                      style={{
                        height:
                          `${(item.amount / maxAmount) * 100}%`,
                      }}
                    />

                  </div>

                  <p className="mt-3 text-center text-[10px] font-medium text-muted-foreground">
                    {item.month}
                  </p>

                </div>
              ))}

            </div>

          </div>

        </div>

      </div>

      {/* Legend */}
      <div className="mt-5 flex items-center gap-2 border-t pt-4">

        <span className="size-2.5 rounded-sm bg-neutral-900" />

        <p className="text-xs text-muted-foreground">
          Completed sales · Demo dataset
        </p>

      </div>

    </section>
  );
}
