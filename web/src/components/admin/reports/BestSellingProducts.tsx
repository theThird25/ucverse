import { Package } from "lucide-react";

import type {
  ProductSales,
} from "@/types/report.types";

import {
  formatReportCurrency,
} from "@/services/report.service";

interface Props {

  products: ProductSales[];
}

export default function BestSellingProducts({
  products,
}: Props) {

  const maxUnits = Math.max(

    1,

    ...products.map(
      product => product.unitsSold
    )
  );

  return (

    <section className="rounded-xl border bg-background p-5 sm:p-6">

      <div className="flex items-center justify-between gap-3">

        <div>

          <h2 className="font-semibold">

            Best-selling products

          </h2>

          <p className="mt-1 text-xs text-muted-foreground">

            Ranked by completed units sold

          </p>

        </div>

        <Package className="size-5 text-muted-foreground" />

      </div>

      {products.length === 0 ? (

        <div className="py-12 text-center">

          <Package className="mx-auto mb-3 size-8 text-muted-foreground" />

          <p className="text-sm text-muted-foreground">

            No product sales recorded.

          </p>

        </div>

      ) : (

        <div className="mt-6 space-y-5">

          {products.map((product, index) => (

            <div
              key={product.productId}
              className="space-y-2"
            >

              <div className="flex items-start justify-between gap-3">

                <div className="min-w-0">

                  <p className="truncate text-sm font-medium">

                    {index + 1}. {product.productName}

                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">

                    {formatReportCurrency(
                      product.revenueCentavos
                    )}

                  </p>

                </div>

                <span className="shrink-0 text-sm font-semibold">

                  {product.unitsSold} sold

                </span>

              </div>

              <div className="h-2 overflow-hidden rounded-full bg-secondary">

                <div

                  className="h-full rounded-full bg-foreground"

                  style={{

                    width:
                      `${product.unitsSold / maxUnits * 100}%`,

                  }}

                />

              </div>

            </div>
          ))}

        </div>

      )}

    </section>
  );
}