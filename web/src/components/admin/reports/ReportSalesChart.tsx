
import { useMemo, useState } from "react";

import type { SalesPoint } from "@/types/report.types";

import {
  formatReportCurrency,
} from "@/services/report.service";

interface Props {
  sales: SalesPoint[];
}

type Grouping = "daily" | "weekly" | "monthly";

interface ChartPoint {
  label: string;
  revenueCentavos: number;
  orders: number;
  unitsSold: number;
}

export default function ReportSalesChart({
  sales,
}: Props) {
  const [grouping, setGrouping] =
    useState<Grouping>("weekly");

  const points = useMemo(() => {
    const groups = new Map<string, ChartPoint>();

    for (const point of sales) {
      let label = point.date;

      if (grouping === "monthly") {
        label = point.date.slice(0, 7);
      }

      if (grouping === "weekly") {
        const date = new Date(
          `${point.date}T00:00:00Z`
        );

        const day = date.getUTCDay();
        const offset = day === 0 ? 6 : day - 1;

        date.setUTCDate(
          date.getUTCDate() - offset
        );

        label = date.toISOString().slice(0, 10);
      }

      const existing = groups.get(label) ?? {
        label,
        revenueCentavos: 0,
        orders: 0,
        unitsSold: 0,
      };

      existing.revenueCentavos +=
        point.revenueCentavos;

      existing.orders += point.orders;
      existing.unitsSold += point.unitsSold;

      groups.set(label, existing);
    }

    return [...groups.values()].sort(
      (a, b) => a.label.localeCompare(b.label)
    );
  }, [sales, grouping]);

  const total = points.reduce(
    (sum, point) => sum + point.revenueCentavos,
    0
  );

  const maxRevenue = Math.max(
    100,
    ...points.map(point => point.revenueCentavos)
  );

  const chartWidth = Math.max(
    640,
    points.length * 38 + 120
  );

  const chartHeight = 280;
  const left = 100;
  const top = 20;
  const bottom = 230;

  const plotWidth = chartWidth - left - 20;
  const plotHeight = bottom - top;

  const step =
    plotWidth / Math.max(points.length, 1);

  const barWidth = Math.max(
    2,
    Math.min(step * 0.65, 42)
  );

  return (
    <section className="min-w-0 rounded-xl border bg-background p-5 sm:p-6">

      <div className="flex flex-wrap items-start justify-between gap-4">

        <div>
          <h2 className="font-semibold">
            Sales overview
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Revenue from paid and completed orders
          </p>

          <p className="mt-4 text-2xl font-semibold">
            {formatReportCurrency(total)}
          </p>
        </div>

        <select
          aria-label="Sales chart grouping"
          value={grouping}
          onChange={event =>
            setGrouping(
              event.target.value as Grouping
            )
          }
          className="h-10 rounded-lg border bg-background px-3 text-sm"
        >
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </select>

      </div>

      {total === 0 && (
        <p className="mt-5 rounded-lg bg-secondary/50 p-3 text-sm text-muted-foreground">
          No completed sales during this period.
        </p>
      )}

      <div className="mt-6 overflow-x-auto">

        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          width="100%"
          role="img"
          aria-label="Completed order revenue bar chart"
          style={{ minWidth: chartWidth }}
          className="text-foreground"
        >

          {[0, 1, 2, 3, 4].map(index => {
            const y =
              top + plotHeight * index / 4;

            const value =
              maxRevenue * (4 - index) / 4;

            return (
              <g key={index}>

                <line
                  x1={left}
                  x2={chartWidth - 20}
                  y1={y}
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity="0.1"
                />

                <text
                  x={left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="currentColor"
                  opacity="0.6"
                >
                  {formatReportCurrency(value)}
                </text>

              </g>
            );
          })}

          {points.map((point, index) => {
            const height =
              point.revenueCentavos /
              maxRevenue *
              plotHeight;

            const x =
              left +
              index * step +
              (step - barWidth) / 2;

            const label =
              grouping === "monthly"
                ? point.label
                : point.label.slice(5);

            return (
              <g key={point.label}>

                <rect
                  x={x}
                  y={bottom - height}
                  width={barWidth}
                  height={height}
                  rx="3"
                  fill="currentColor"
                  opacity="0.85"
                >
                  <title>
                    {point.label}:{" "}
                    {formatReportCurrency(
                      point.revenueCentavos
                    )}
                    {" — "}
                    {point.orders} orders
                  </title>
                </rect>

                <text
                  x={x + barWidth / 2}
                  y={bottom + 20}
                  fontSize="10"
                  textAnchor="middle"
                  fill="currentColor"
                  opacity="0.65"
                >
                  {label}
                </text>

              </g>
            );
          })}

        </svg>

      </div>

    </section>
  );
}
