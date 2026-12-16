import { Card, CardContent } from "@/components/ui/card"
import type {
  DashboardCustomers,
  DashboardOverview,
  DashboardProducts,
} from "@/types/dashboard"

import { formatDashboardAmount } from "./overview-format"
import { metricIcons } from "./overview-data"

interface OverviewMetricCardsProps {
  overview: DashboardOverview
  customers: DashboardCustomers
  products: DashboardProducts
}

export function OverviewMetricCards({
  overview,
  customers,
  products,
}: OverviewMetricCardsProps) {
  const metrics = [
    {
      ...metricIcons.revenue,
      value: formatDashboardAmount(overview.totalRevenue),
      detail: "Paid, non-cancelled orders",
    },
    {
      ...metricIcons.orders,
      value: overview.totalOrders.toLocaleString(),
      detail: `${overview.pendingOrders.toLocaleString()} pending`,
    },
    {
      ...metricIcons.customers,
      value: customers.totalCustomers.toLocaleString(),
      detail: `${customers.newCustomersInRange.toLocaleString()} new this period`,
    },
    {
      ...metricIcons.products,
      value: products.summary.totalProducts.toLocaleString(),
      detail: `${products.summary.activeProducts.toLocaleString()} active · ${products.summary.inactiveProducts.toLocaleString()} inactive`,
    },
  ]

  return (
    <section
      aria-label="Store metrics"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {metrics.map((metric) => {
        const Icon = metric.icon
        return (
          <Card
            key={metric.label}
            className="gap-0 rounded-xl border-border/70 bg-card py-0 shadow-sm shadow-slate-950/[0.025] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-slate-950/[0.06]"
          >
            <CardContent className="p-5 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[13px] font-medium text-muted-foreground">
                    {metric.label}
                  </p>
                  <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
                    <span className="text-[1.8rem] leading-none font-semibold tracking-[-0.04em] tabular-nums">
                      {metric.value}
                    </span>
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {metric.unit}
                    </span>
                  </p>
                </div>
                <div
                  className={`rounded-xl p-2.5 ring-1 ring-current/10 ${metric.tone}`}
                >
                  <Icon className="size-[18px]" />
                </div>
              </div>
              <p className="mt-4 border-t border-border/60 pt-3 text-xs text-muted-foreground">
                {metric.detail}
              </p>
            </CardContent>
          </Card>
        )
      })}
    </section>
  )
}
